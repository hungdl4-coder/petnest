import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../store/authStore'

export default function Register() {
  const { t } = useTranslation()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const register = useAuthStore((s) => s.register)
  const navigate = useNavigate()

  function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }) }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError(t('auth.passwordMismatch')); return }
    if (form.password.length < 6) { setError(t('auth.passwordTooShort')); return }
    const ok = register(form.name, form.email, form.password)
    if (!ok) { setError(t('auth.emailTaken')); return }
    navigate('/', { replace: true })
  }

  const fields = [
    { name: 'name', label: t('auth.fullName'), type: 'text', placeholder: t('auth.namePlaceholder') },
    { name: 'email', label: t('auth.email'), type: 'email', placeholder: 'you@example.com' },
    { name: 'password', label: t('auth.password'), type: 'password', placeholder: '••••••••' },
    { name: 'confirm', label: t('auth.confirmPassword'), type: 'password', placeholder: '••••••••' },
  ]

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading text-3xl font-bold text-accent">🐾 PetNest</Link>
          <p className="text-muted mt-2 text-sm">{t('auth.registerTitle')}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface border border-surface rounded-2xl p-8 space-y-5">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>
          )}

          {fields.map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-foreground mb-2">{field.label}</label>
              <input
                type={field.type} name={field.name} value={form[field.name]}
                onChange={handleChange} required placeholder={field.placeholder}
                className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>
          ))}

          <button type="submit" className="w-full bg-accent text-bg font-semibold py-3 rounded-full hover:bg-accent/90 transition-colors">
            {t('auth.registerBtn')}
          </button>

          <p className="text-center text-sm text-muted">
            {t('auth.hasAccount')}{' '}
            <Link to="/login" className="text-accent hover:underline">{t('auth.loginLink')}</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
