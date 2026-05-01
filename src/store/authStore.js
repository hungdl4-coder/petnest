import { create } from 'zustand'

// ---------------------------------------------------------------------------
// Detect if Firebase is configured (not placeholder values)
// ---------------------------------------------------------------------------
const FIREBASE_CONFIGURED =
  !!import.meta.env.VITE_FIREBASE_API_KEY &&
  !import.meta.env.VITE_FIREBASE_API_KEY.startsWith('your-')

// ---------------------------------------------------------------------------
// Mock users (used when Firebase is not configured)
// ---------------------------------------------------------------------------
const MOCK_USERS = [
  { uid: 'admin-1', name: 'Admin PetNest', email: 'admin@petnest.vn', password: 'admin123', role: 'admin', registeredAt: '2024-01-01', photoURL: null },
  { uid: 'user-1',  name: 'Nguyễn Văn A',  email: 'user@petnest.vn',  password: 'user123',  role: 'customer', registeredAt: '2024-02-15', photoURL: null },
]

function getMockUsers() {
  const stored = localStorage.getItem('petnest-registered-users')
  const extra  = stored ? JSON.parse(stored) : []
  return [...MOCK_USERS, ...extra]
}

// ---------------------------------------------------------------------------
// Admin email whitelist (from .env.local)
// ---------------------------------------------------------------------------
const ADMIN_EMAILS = (import.meta.env.VITE_ADMIN_EMAILS ?? 'admin@petnest.vn')
  .split(',').map((e) => e.trim()).filter(Boolean)

function deriveRole(email) {
  return ADMIN_EMAILS.includes(email) ? 'admin' : 'customer'
}

// ---------------------------------------------------------------------------
// Member tier (reads orders by uid)
// ---------------------------------------------------------------------------
export function getMemberTier(uid) {
  const stored = localStorage.getItem('petnest-orders')
  const allOrders = stored ? JSON.parse(stored) : []
  const cutoff = new Date()
  cutoff.setFullYear(cutoff.getFullYear() - 1)

  const annual = allOrders
    .filter((o) =>
      (o.uid === uid || o.customerId === uid) &&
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
// Firebase error → i18n key (only used when Firebase is configured)
// ---------------------------------------------------------------------------
function mapFirebaseError(code) {
  const map = {
    'auth/user-not-found':                           'auth.wrongCredentials',
    'auth/wrong-password':                           'auth.wrongCredentials',
    'auth/invalid-credential':                       'auth.wrongCredentials',
    'auth/email-already-in-use':                     'auth.emailTaken',
    'auth/weak-password':                            'auth.passwordTooShort',
    'auth/account-exists-with-different-credential': 'auth.oauthConflict',
    'auth/popup-closed-by-user':                     null,
    'auth/cancelled-popup-request':                  null,
  }
  return map[code] ?? 'auth.unknownError'
}

// ---------------------------------------------------------------------------
// Zustand store
// ---------------------------------------------------------------------------
export const useAuthStore = create((set, get) => ({
  user:    null,
  loading: true,

  // internal (used by authListener.js)
  _setUser:    (user)    => set({ user }),
  _setLoading: (loading) => set({ loading }),
  _deriveRole: deriveRole,

  // ── login ────────────────────────────────────────────────────────────────
  async login(email, password) {
    // MOCK MODE
    if (!FIREBASE_CONFIGURED) {
      const found = getMockUsers().find((u) => u.email === email && u.password === password)
      if (!found) return { ok: false, errorKey: 'auth.wrongCredentials' }
      const { password: _, ...safe } = found
      set({ user: safe, loading: false })
      return { ok: true }
    }
    // FIREBASE MODE
    try {
      const { signInWithEmailAndPassword } = await import('firebase/auth')
      const { auth } = await import('../lib/firebase')
      await signInWithEmailAndPassword(auth, email, password)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      return { ok: false, errorKey: key }
    }
  },

  // ── Google OAuth ──────────────────────────────────────────────────────────
  async loginWithGoogle() {
    if (!FIREBASE_CONFIGURED) return { ok: false, errorKey: 'auth.unknownError' }
    try {
      const { signInWithPopup } = await import('firebase/auth')
      const { auth, googleProvider } = await import('../lib/firebase')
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
    if (!FIREBASE_CONFIGURED) return { ok: false, errorKey: 'auth.unknownError' }
    try {
      const { signInWithPopup } = await import('firebase/auth')
      const { auth, facebookProvider } = await import('../lib/firebase')
      await signInWithPopup(auth, facebookProvider)
      return { ok: true }
    } catch (e) {
      const key = mapFirebaseError(e.code)
      if (!key) return { ok: false, errorKey: null }
      return { ok: false, errorKey: key }
    }
  },

  // ── register ──────────────────────────────────────────────────────────────
  async register(name, email, password) {
    // MOCK MODE
    if (!FIREBASE_CONFIGURED) {
      const exists = getMockUsers().some((u) => u.email === email)
      if (exists) return { ok: false, errorKey: 'auth.emailTaken' }
      const stored = localStorage.getItem('petnest-registered-users')
      const extra  = stored ? JSON.parse(stored) : []
      const newUser = {
        uid:          `mock-${Date.now()}`,
        name, email, password,
        role:         deriveRole(email),
        registeredAt: new Date().toISOString().split('T')[0],
        photoURL:     null,
      }
      localStorage.setItem('petnest-registered-users', JSON.stringify([...extra, newUser]))
      const { password: _, ...safe } = newUser
      set({ user: safe, loading: false })
      return { ok: true }
    }
    // FIREBASE MODE
    try {
      const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth')
      const { auth } = await import('../lib/firebase')
      const credential = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(credential.user, { displayName: name })
      set({
        user: {
          uid:          credential.user.uid,
          name,
          email:        credential.user.email,
          photoURL:     null,
          role:         deriveRole(credential.user.email),
          registeredAt: new Date().toISOString().split('T')[0],
        },
      })
      return { ok: true }
    } catch (e) {
      return { ok: false, errorKey: mapFirebaseError(e.code) ?? 'auth.unknownError' }
    }
  },

  // ── logout ────────────────────────────────────────────────────────────────
  logout() {
    if (!FIREBASE_CONFIGURED) {
      set({ user: null })
      return
    }
    import('firebase/auth').then(({ signOut }) =>
      import('../lib/firebase').then(({ auth }) => signOut(auth))
    )
  },

  isAdmin() { return get().user?.role === 'admin' },
}))
