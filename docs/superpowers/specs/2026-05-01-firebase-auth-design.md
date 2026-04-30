# Firebase Auth Integration Design

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the plaintext mock auth system with Firebase Authentication, enabling Gmail and Facebook OAuth login alongside email/password, while preserving the member tier (loyalty) system.

**Date:** 2026-05-01

---

## 1. Context & Current State

### What exists today

| Component | Current behavior | Problem |
|-----------|-----------------|---------|
| `authStore.js` | Zustand + localStorage, `MOCK_USERS` hardcoded | Plaintext passwords, no real auth |
| `Login.jsx` | Email + password form, demo credentials visible | No OAuth |
| `Register.jsx` | Creates user in localStorage | No email verification |
| `ProtectedRoute.jsx` | Checks Zustand `user` state | No token validation |
| `getMemberTier()` | Queries `petnest-orders` by `customerId` | Must migrate to Firebase UID |

### What does NOT change
- UI layout of Login / Register pages (keep form design, just add OAuth buttons)
- Member tier thresholds and logic
- Orders / bookings data structure in localStorage (extend, don't replace)
- Admin panel structure and protected routes
- Cart store (cartStore.js) — unchanged

---

## 2. Architecture Decision

### Chosen: Firebase Auth (client-only, no backend)

**Firebase project** → enable 3 providers:
1. Email/Password
2. Google (Gmail)
3. Facebook

**No Firestore** — user profiles and orders remain in localStorage. Firebase Auth is used only for identity (UID + display name + email + photo). This minimises cost and avoids a data migration.

**Admin role** — stored as a custom claim via Firebase Admin SDK at project setup (one-time CLI command), checked in `ProtectedRoute`. During development, the existing admin check (`user.role === 'admin'`) is preserved using a local whitelist of admin emails read from `.env`.

**Session persistence** — Firebase SDK handles token refresh automatically. Zustand mirrors the Firebase user object for the rest of the app to consume identically to before.

---

## 3. New Files

```
src/
  lib/
    firebase.js            ← Firebase app init (env vars)
  store/
    authStore.js           ← REPLACE: wraps Firebase Auth, same public API
  components/
    auth/
      ProtectedRoute.jsx   ← UPDATE: checks Zustand user (populated by Firebase)
      OAuthButtons.jsx     ← NEW: Google + Facebook sign-in buttons
  pages/
    Login.jsx              ← UPDATE: add OAuthButtons, remove demo credentials
    Register.jsx           ← UPDATE: add OAuthButtons, email verification notice
```

---

## 4. Firebase Setup (one-time, manual)

```bash
# 1. Install SDK
npm install firebase

# 2. Create .env.local (never commit)
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
```

Console steps (documented, not automated):
1. Create Firebase project at console.firebase.google.com
2. Enable Authentication → Sign-in method → Google ✅, Facebook ✅, Email/Password ✅
3. For Facebook: create Meta app, paste App ID + Secret into Firebase Console
4. Add `localhost` and production domain to Authorized Domains

---

## 5. `src/lib/firebase.js`

```js
import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider, FacebookAuthProvider } from 'firebase/auth'

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
}

export const firebaseApp  = initializeApp(firebaseConfig)
export const auth         = getAuth(firebaseApp)
export const googleProvider   = new GoogleAuthProvider()
export const facebookProvider = new FacebookAuthProvider()
```

---

## 6. Rewritten `authStore.js`

### Public API (identical to current — zero changes in consumers)

| Method | Signature | Behaviour |
|--------|-----------|-----------|
| `login(email, password)` | `async → bool` | Firebase `signInWithEmailAndPassword` |
| `loginWithGoogle()` | `async → bool` | Firebase `signInWithPopup(googleProvider)` |
| `loginWithFacebook()` | `async → bool` | Firebase `signInWithPopup(facebookProvider)` |
| `register(name, email, password)` | `async → bool` | Firebase `createUserWithEmailAndPassword` + `updateProfile` |
| `logout()` | `void` | Firebase `signOut` |
| `isAdmin()` | `bool` | `user.role === 'admin'` |
| `user` | state | `{ uid, name, email, photoURL, role, registeredAt }` |

### `user` object shape (mirrored from Firebase into Zustand)

```js
{
  uid:          'firebase-uid-string',   // replaces old numeric id
  name:         'Nguyen Van A',          // displayName from Firebase
  email:        'user@gmail.com',
  photoURL:     'https://...',           // from Google/Facebook profile
  role:         'customer' | 'admin',   // derived from ADMIN_EMAILS whitelist
  registeredAt: '2026-05-01',           // ISO date string, set on first login
}
```

### Admin detection

```js
const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS ?? 'admin@petnest.vn')
  .split(',').map(e => e.trim())

function deriveRole(email) {
  return ADMIN_EMAILS.includes(email) ? 'admin' : 'customer'
}
```

Add to `.env.local`:
```
VITE_ADMIN_EMAILS=admin@petnest.vn,hungdl4@gmail.com
```

### `onAuthStateChanged` listener

Replaces the Zustand `persist` middleware. On mount (called once in `main.jsx`):

```js
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { useAuthStore } from './authStore'

onAuthStateChanged(auth, (firebaseUser) => {
  if (firebaseUser) {
    const role = deriveRole(firebaseUser.email)
    const registeredAt = firebaseUser.metadata.creationTime?.split(' ').slice(1,4).join(' ')
    useAuthStore.getState()._setUser({
      uid: firebaseUser.uid,
      name: firebaseUser.displayName ?? firebaseUser.email,
      email: firebaseUser.email,
      photoURL: firebaseUser.photoURL ?? null,
      role,
      registeredAt,
    })
  } else {
    useAuthStore.getState()._setUser(null)
  }
})
```

Zustand store removes `persist` middleware (Firebase handles session persistence):

```js
export const useAuthStore = create((set, get) => ({
  user: null,
  _setUser: (user) => set({ user }),
  async login(email, password) { ... },
  async loginWithGoogle() { ... },
  async loginWithFacebook() { ... },
  async register(name, email, password) { ... },
  logout() { signOut(auth) },
  isAdmin() { return get().user?.role === 'admin' },
}))
```

### Error codes → i18n keys

| Firebase error | i18n key |
|----------------|----------|
| `auth/user-not-found` | `auth.wrongCredentials` |
| `auth/wrong-password` | `auth.wrongCredentials` |
| `auth/email-already-in-use` | `auth.emailTaken` |
| `auth/weak-password` | `auth.passwordTooShort` |
| `auth/popup-closed-by-user` | (silently ignored) |
| `auth/account-exists-with-different-credential` | `auth.oauthConflict` (new key) |

New i18n keys to add (vi + en):
- `auth.oauthConflict` — "Email này đã được đăng ký theo cách khác. Hãy thử đăng nhập bằng Google hoặc email/mật khẩu."

---

## 7. `OAuthButtons.jsx`

```jsx
// Renders two buttons: "Tiếp tục với Google" and "Tiếp tục với Facebook"
// Props: { onGoogle, onFacebook, loading }
// Uses existing Button component + SVG brand icons (inline, no external dependency)
```

Placed below the form's submit button, separated by an `OR` divider.

---

## 8. `Login.jsx` changes

- Add `async` to `handleSubmit`, call `await login(email, password)` 
- Add `<OAuthButtons onGoogle={loginWithGoogle} onFacebook={loginWithFacebook} loading={loading} />`
- Remove demo credentials block (`admin@petnest.vn / admin123`)
- Add `loading` state to disable buttons during async auth

---

## 9. `Register.jsx` changes

- Add `<OAuthButtons>` (same as Login — OAuth creates account automatically)
- After register, show notice: "Check your email to verify your account" (Firebase sends this automatically when `sendEmailVerification` is called)
- Remove confirm-password field requirement for OAuth path (irrelevant)
- Add `loading` state

---

## 10. `ProtectedRoute.jsx` changes

Current:
```jsx
if (!user) return <Navigate to="/login" replace />
```

Add loading state for Firebase auth initialisation:
```jsx
const { user, loading } = useAuthStore()
if (loading) return <div className="...">Loading...</div>  // spinner
if (!user) return <Navigate to="/login" replace />
```

`loading` is `true` until the first `onAuthStateChanged` fires (prevents redirect flash on page refresh).

---

## 11. Member Tier — `getMemberTier()` Migration

**Current:** queries orders by `customerId` (numeric, from `Date.now()`)

**New:** queries by `uid` (Firebase string UID)

Change in `authStore.js`:
```js
// Orders created after this migration store uid:
{ id, uid: 'firebase-uid', items, total, status, date }

// getMemberTier reads uid:
export function getMemberTier(uid) {
  const allOrders = JSON.parse(localStorage.getItem('petnest-orders') ?? '[]')
  const cutoff = new Date(); cutoff.setFullYear(cutoff.getFullYear() - 1)
  const annual = allOrders
    .filter(o => o.uid === uid && o.status !== 'cancelled' && new Date(o.date) >= cutoff)
    .reduce((sum, o) => sum + (o.total ?? 0), 0)
  // tier logic unchanged...
}
```

**Compatibility:** Old orders with `customerId` (numeric) are not migrated — they simply won't match the new UID. This is acceptable for a demo app (fresh start). Old mock users lose their order history on migration.

---

## 12. `main.jsx` — Bootstrap auth listener

```jsx
import './authListener'   // import side-effect only — registers onAuthStateChanged
import React from 'react'
import ReactDOM from 'react-dom/client'
// ...
```

New file `src/authListener.js`:
```js
import { onAuthStateChanged } from 'firebase/auth'
import { auth } from './lib/firebase'
import { useAuthStore } from './store/authStore'

onAuthStateChanged(auth, (firebaseUser) => {
  const store = useAuthStore.getState()
  if (firebaseUser) {
    store._setUser({
      uid:          firebaseUser.uid,
      name:         firebaseUser.displayName ?? firebaseUser.email,
      email:        firebaseUser.email,
      photoURL:     firebaseUser.photoURL ?? null,
      role:         store._deriveRole(firebaseUser.email),
      registeredAt: new Date(firebaseUser.metadata.creationTime).toISOString().split('T')[0],
    })
  } else {
    store._setUser(null)
  }
  store._setLoading(false)
})
```

---

## 13. UI Additions

### `Profile.jsx`

Add below user avatar:
```jsx
{user.photoURL && (
  <img src={user.photoURL} alt="" className="w-16 h-16 rounded-full object-cover" />
)}
```
Replace initials avatar with photo when available (Google/Facebook provide profile picture).

### Navbar / Avatar

If `user.photoURL` exists, show it in the Navbar avatar circle instead of initials.

---

## 14. What Is NOT in Scope

- Firestore / cloud database — orders stay in localStorage
- Email verification enforcement (Firebase sends the email, but we don't block login if unverified — this is a demo app)
- Password reset flow (nice-to-have, out of scope for this spec)
- Apple Sign-In
- Phone number auth
- Multi-factor authentication

---

## 15. File Change Summary

| File | Action | Notes |
|------|--------|-------|
| `src/lib/firebase.js` | CREATE | App init + providers |
| `src/authListener.js` | CREATE | onAuthStateChanged bootstrap |
| `src/store/authStore.js` | REWRITE | Firebase methods, same public API |
| `src/components/auth/OAuthButtons.jsx` | CREATE | Google + Facebook buttons |
| `src/components/auth/ProtectedRoute.jsx` | UPDATE | Add `loading` state |
| `src/pages/Login.jsx` | UPDATE | Add OAuthButtons, async, remove demo creds |
| `src/pages/Register.jsx` | UPDATE | Add OAuthButtons, email verification notice |
| `src/pages/Profile.jsx` | UPDATE | Show photoURL from OAuth provider |
| `src/main.jsx` | UPDATE | Import authListener |
| `.env.local` | CREATE | Firebase env vars + admin emails |
| `.gitignore` | UPDATE | Ensure `.env.local` is listed |
| `package.json` | UPDATE | Add `firebase` dependency |
| `src/locales/vi.json` | UPDATE | Add `auth.oauthConflict` key |
| `src/locales/en.json` | UPDATE | Add `auth.oauthConflict` key |

---

## 16. Testing Checklist

- [ ] Email/password register → lands on home, `user` populated in Zustand
- [ ] Email/password login → correct role, admin redirects to `/admin`
- [ ] Wrong password → shows Vietnamese error, no crash
- [ ] Google OAuth → popup appears, on success user set, closes popup
- [ ] Facebook OAuth → same as Google
- [ ] Page refresh → `loading` shows briefly, then user restored from Firebase session (no flash to login)
- [ ] Logout → user cleared, redirect to home
- [ ] Admin email in `VITE_ADMIN_EMAILS` → `user.role === 'admin'`, can access `/admin`
- [ ] Non-admin → `/admin` redirects to `/login`
- [ ] Profile page → shows photo from Google/Facebook if available
- [ ] Member tier → correctly calculates from orders with matching `uid`
