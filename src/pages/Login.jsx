import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const login = useAuthStore((s) => s.login)
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()

  if (user) {
    navigate(user.role === 'admin' ? '/admin' : '/', { replace: true })
    return null
  }

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    const ok = login(email, password)
    if (!ok) {
      setError('Email hoặc mật khẩu không đúng.')
      return
    }
    const role = useAuthStore.getState().user?.role
    navigate(role === 'admin' ? '/admin' : '/', { replace: true })
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading text-3xl font-bold text-accent">🐾 PetNest</Link>
          <p className="text-muted mt-2 text-sm">Đăng nhập tài khoản</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface border border-surface rounded-2xl p-8 space-y-5">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-400 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Mật khẩu</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
              className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent transition-colors"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-accent text-bg font-semibold py-3 rounded-full hover:bg-accent/90 transition-colors"
          >
            Đăng nhập
          </button>

          <p className="text-center text-sm text-muted">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="text-accent hover:underline">Đăng ký ngay</Link>
          </p>

          <div className="border-t border-surface pt-4 text-center text-xs text-muted space-y-1">
            <p>Demo: <span className="text-accent">admin@petnest.vn</span> / admin123</p>
            <p>Demo: <span className="text-accent">user@petnest.vn</span> / user123</p>
          </div>
        </form>
      </div>
    </div>
  )
}
