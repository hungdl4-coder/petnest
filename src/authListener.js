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
