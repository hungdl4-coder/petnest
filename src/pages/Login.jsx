import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/authStore'
import OAuthButtons from '../components/auth/OAuthButtons'

export default function Login() {
  const { t } = useTranslation()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const login             = useAuthStore((s) => s.login)
  const loginWithGoogle   = useAuthStore((s) => s.loginWithGoogle)
  const loginWithFacebook = useAuthStore((s) => s.loginWithFacebook)
  const user              = useAuthStore((s) => s.user)
  const navigate          = useNavigate()

  if (user) {
    navigate(user.role === 'admin' ? '/admin' : '/', { replace: true })
    return null
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (!result.ok) {
      if (result.errorKey) setError(t(result.errorKey))
      return
    }
    const role = useAuthStore.getState().user?.role
    navigate(role === 'admin' ? '/admin' : '/', { replace: true })
  }

  async function handleGoogle() {
    setError('')
    setLoading(true)
    const result = await loginWithGoogle()
    setLoading(false)
    if (!result.ok && result.errorKey) { setError(t(result.errorKey)); return }
    const role = useAuthStore.getState().user?.role
    navigate(role === 'admin' ? '/admin' : '/', { replace: true })
  }

  async function handleFacebook() {
    setError('')
    setLoading(true)
    const result = await loginWithFacebook()
    setLoading(false)
    if (!result.ok && result.errorKey) { setError(t(result.errorKey)); return }
    const role = useAuthStore.getState().user?.role
    navigate(role === 'admin' ? '/admin' : '/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading text-3xl font-bold text-accent">🐾 PetNest</Link>
          <p className="text-muted mt-2 text-sm">{t('auth.loginTitle')}</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-8">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 text-sm px-4 py-3 rounded-lg mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">{t('auth.email')}</label>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                placeholder="you@example.com" disabled={loading}
                className="w-full bg-bg border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">{t('auth.password')}</label>
              <input
                type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                placeholder="••••••••" disabled={loading}
                className="w-full bg-bg border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors disabled:opacity-60"
              />
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-accent text-bg font-semibold py-3 rounded-full hover:bg-accent/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
              )}
              {t('auth.loginBtn')}
            </button>
          </form>

          <OAuthButtons onGoogle={handleGoogle} onFacebook={handleFacebook} loading={loading} />

          <p className="text-center text-sm text-muted mt-5">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-accent hover:underline">{t('auth.registerLink')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
