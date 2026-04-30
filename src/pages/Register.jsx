import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/authStore'
import OAuthButtons from '../components/auth/OAuthButtons'

export default function Register() {
  const { t } = useTranslation()
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError]     = useState('')
  const [loading, setLoading] = useState(false)

  const register          = useAuthStore((s) => s.register)
  const loginWithGoogle   = useAuthStore((s) => s.loginWithGoogle)
  const loginWithFacebook = useAuthStore((s) => s.loginWithFacebook)
  const navigate          = useNavigate()

  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError(t('auth.passwordMismatch')); return }
    if (form.password.length < 6) { setError(t('auth.passwordTooShort')); return }
    setLoading(true)
    const result = await register(form.name, form.email, form.password)
    setLoading(false)
    if (!result.ok) { setError(t(result.errorKey)); return }
    navigate('/', { replace: true })
  }

  async function handleGoogle() {
    setError('')
    setLoading(true)
    const result = await loginWithGoogle()
    setLoading(false)
    if (!result.ok && result.errorKey) { setError(t(result.errorKey)); return }
    navigate('/', { replace: true })
  }

  async function handleFacebook() {
    setError('')
    setLoading(true)
    const result = await loginWithFacebook()
    setLoading(false)
    if (!result.ok && result.errorKey) { setError(t(result.errorKey)); return }
    navigate('/', { replace: true })
  }

  const fields = [
    { name: 'name',     label: t('auth.fullName'),        type: 'text',     placeholder: t('auth.namePlaceholder') },
    { name: 'email',    label: t('auth.email'),           type: 'email',    placeholder: 'you@example.com' },
    { name: 'password', label: t('auth.password'),        type: 'password', placeholder: '••••••••' },
    { name: 'confirm',  label: t('auth.confirmPassword'), type: 'password', placeholder: '••••••••' },
  ]

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading text-3xl font-bold text-accent">🐾 PetNest</Link>
          <p className="text-muted mt-2 text-sm">{t('auth.registerTitle')}</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-8">
          {error && (
            <div className="bg-red-100 border border-red-300 text-red-700 text-sm px-4 py-3 rounded-lg mb-5">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {fields.map((field) => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-foreground mb-2">{field.label}</label>
                <input
                  type={field.type} name={field.name} value={form[field.name]}
                  onChange={handleChange} required placeholder={field.placeholder} disabled={loading}
                  className="w-full bg-bg border border-border rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors disabled:opacity-60"
                />
              </div>
            ))}

            <button
              type="submit" disabled={loading}
              className="w-full bg-accent text-bg font-semibold py-3 rounded-full hover:bg-accent/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-bg border-t-transparent rounded-full animate-spin" />
              )}
              {t('auth.registerBtn')}
            </button>
          </form>

          <OAuthButtons onGoogle={handleGoogle} onFacebook={handleFacebook} loading={loading} />

          <p className="text-center text-sm text-muted mt-5">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-accent hover:underline">{t('auth.loginLink')}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
