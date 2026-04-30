import { create } from 'zustand'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { auth, googleProvider, facebookProvider } from '../lib/firebase'

// ---------------------------------------------------------------------------
// Admin email whitelist (from .env.local)
// ---------------------------------------------------------------------------
const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS ?? '')
  .split(',')
  .map((e) => e.trim())
  .filter(Boolean)

function deriveRole(email) {
  return ADMIN_EMAILS.includes(email) ? 'admin' : 'customer'
}

// ---------------------------------------------------------------------------
// Member tier calculation (reads orders from localStorage by uid)
// ---------------------------------------------------------------------------
export function getMemberTier(uid) {
  const stored = localStorage.getItem('petnest-orders')
  const allOrders = stored ? JSON.parse(stored) : []
  const cutoff = new Date()
  cutoff.setFullYear(cutoff.getFullYear() - 1)

  const annual = allOrders
    .filter(
      (o) =>
        o.uid === uid &&
        o.status !== 'cancelled' &&
        new Date(o.date ?? o.createdAt) >= cutoff
    )
    .reduce((sum, o) => sum + (o.total ?? 0), 0)

  if (annual >= 15_000_000) return { tier: 'diamond', label: 'Kim cương', emoji: '💎', discount: 0.15, spending: annual }
  if (annual >= 8_000_000)  return { tier: 'gold',    label: 'Vàng',      emoji: '🥇', discount: 0.10, spending: annual }
  if (annual >= 3_000_000)  return { tier: 'silver',  label: 'Bạc',       emoji: '🥈', discount: 0.05, spending: annual }
  return { tier: 'none', label: '', emoji: '', discount: 0, spending: annual }
}

// ---------------------------------------------------------------------------
// Firebase error code → i18n key
// ---------------------------------------------------------------------------
function mapFirebaseError(code) {
  const map = {
    'auth/user-not-found':                           'auth.wrongCredentials',
    'auth/wrong-password':                           'auth.wrongCredentials',
    'auth/invalid-credential':                       'auth.wrongCredentials',
    'auth/email-already-in-use':                     'auth.emailTaken',
    'auth/weak-password':                            'auth.passwordTooShort',
    'auth/account-exists-with-different-credential': 'auth.oauthConflict',
    'auth/popup-closed-by-user':                     null, // silently ignored
    'auth/cancelled-popup-request':                  null,
  }
  return map[code] ?? 'auth.unknownError'
}

// ---------------------------------------------------------------------------
// Zustand store
// ---------------------------------------------------------------------------
export const useAuthStore = create((set, get) => ({
  user: null,
  loading: true, // true until onAuthStateChanged fires the first time

  // ── internal helpers (used by authListener.js) ──────────────────────────
  _setUser:    (user)    => set({ user }),
  _setLoading: (loading) => set({ loading }),
  _deriveRole: deriveRole,

  // ── login with email + password ──────────────────────────────────────────
  async login(email, password) {
    try {
      await signInWithEmailAndPassword(auth, email, password)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      if (!key) return { ok: false, errorKey: null }
      return { ok: false, errorKey: key }
    }
  },

  // ── Google OAuth ──────────────────────────────────────────────────────────
  async loginWithGoogle() {
    try {
      await signInWithPopup(auth, googleProvider)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      if (!key) return { ok: false, errorKey: null }
      return { ok: false, errorKey: key }
    }
  },

  // ── Facebook OAuth ────────────────────────────────────────────────────────
  async loginWithFacebook() {
    try {
      await signInWithPopup(auth, facebookProvider)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      if (!key) return { ok: false, errorKey: null }
      return { ok: false, errorKey: key }
    }
  },

  // ── register with email + password ───────────────────────────────────────
  async register(name, email, password) {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(credential.user, { displayName: name })
      // Patch user immediately (onAuthStateChanged fires after, but displayName
      // might not be set yet in that callback)
      set({
        user: {
          uid:          credential.user.uid,
          name,
          email:        credential.user.email,
          photoURL:     credential.user.photoURL ?? null,
          role:         deriveRole(credential.user.email),
          registeredAt: new Date().toISOString().split('T')[0],
        },
      })
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      return { ok: false, errorKey: key ?? 'auth.unknownError' }
    }
  },

  // ── logout ────────────────────────────────────────────────────────────────
  logout() {
    signOut(auth)
  },

  // ── helpers ───────────────────────────────────────────────────────────────
  isAdmin() {
    return get().user?.role === 'admin'
  },
}))
