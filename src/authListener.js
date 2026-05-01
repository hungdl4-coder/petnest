import { useAuthStore } from './store/authStore'

const FIREBASE_CONFIGURED =
  !!import.meta.env.VITE_FIREBASE_API_KEY &&
  !import.meta.env.VITE_FIREBASE_API_KEY.startsWith('your-')

if (!FIREBASE_CONFIGURED) {
  // No Firebase — immediately clear loading so ProtectedRoute doesn't hang
  useAuthStore.getState()._setLoading(false)
} else {
  Promise.all([
    import('firebase/auth'),
    import('./lib/firebase'),
  ]).then(([{ onAuthStateChanged }, { auth }]) => {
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
  })
}
