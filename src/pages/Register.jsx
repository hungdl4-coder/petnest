import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const register = useAuthStore((s) => s.register)
  const navigate = useNavigate()

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) {
      setError('Mật khẩu xác nhận không khớp.')
      return
    }
    if (form.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.')
      return
    }
    const ok = register(form.name, form.email, form.password)
    if (!ok) {
      setError('Email này đã được đăng ký.')
      return
    }
    navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading text-3xl font-bold text-accent">🐾 PetNest</Link>
          <p className="text-muted mt-2 text-sm">Tạo tài khoản mới</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface border border-surface rounded-2xl p-8 space-y-5">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {[
            { name: 'name', label: 'Họ và tên', type: 'text', placeholder: 'Nguyễn Văn A' },
            { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' },
            { name: 'password', label: 'Mật khẩu', type: 'password', placeholder: '••••••••' },
            { name: 'confirm', label: 'Xác nhận mật khẩu', type: 'password', placeholder: '••••••••' },
          ].map((field) => (
            <div key={field.name}>
              <label className="block text-sm font-medium text-foreground mb-2">{field.label}</label>
              <input
                type={field.type}
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                required
                placeholder={field.placeholder}
                className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors"
              />
            </div>
          ))}

          <button
            type="submit"
            className="w-full bg-accent text-bg font-semibold py-3 rounded-full hover:bg-accent/90 transition-colors"
          >
            Đăng ký
          </button>

          <p className="text-center text-sm text-muted">
            Đã có tài khoản?{' '}
            <Link to="/login" className="text-accent hover:underline">Đăng nhập</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
