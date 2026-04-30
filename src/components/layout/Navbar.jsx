import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useCartStore } from '../../store/cartStore'
import { useAuthStore, getMemberTier } from '../../store/authStore'

const TIER_STYLES = {
  silver:  'bg-slate-400/20 text-slate-300 border border-slate-400/40',
  gold:    'bg-yellow-400/20 text-yellow-300 border border-yellow-400/40',
  diamond: 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/40',
}

export default function Navbar() {
  const { t, i18n } = useTranslation()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)
  const count = useCartStore((s) => s.count())
  const toggleCart = useCartStore((s) => s.toggleCart)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const isAdmin = useAuthStore((s) => s.isAdmin)
  const navigate = useNavigate()

  const tier = user ? getMemberTier(user.id) : null

  const links = [
    { to: '/', label: t('nav.home') },
    { to: '/shop', label: t('nav.shop') },
    { to: '/services', label: t('nav.services') },
    { to: '/booking', label: t('nav.booking') },
    { to: '/monitor', label: t('nav.camera') },
    { to: '/my-pets', label: t('nav.myPets') },
  ]

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    function handleClick(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleLogout() {
    logout()
    setDropdownOpen(false)
    navigate('/')
  }

  function toggleLang() {
    i18n.changeLanguage(i18n.language === 'vi' ? 'en' : 'vi')
  }

  const initials = user ? user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase() : ''

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-bg/90 backdrop-blur border-b border-surface' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
        <Link to="/" className="font-heading text-2xl font-bold text-accent">
          🐾 PetNest
        </Link>

        <div className="hidden md:flex items-center gap-8">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? 'text-accent' : 'text-foreground hover:text-accent'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {/* Language toggle */}
          <button
            onClick={toggleLang}
            className="hidden md:block font-mono text-xs text-muted hover:text-accent transition-colors border border-muted/30 px-2 py-1 rounded-full"
          >
            {t('nav.lang')}
          </button>

          <button onClick={toggleCart} className="relative text-foreground hover:text-accent transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-accent text-bg text-xs font-mono w-5 h-5 rounded-full flex items-center justify-center">
                {count}
              </span>
            )}
          </button>

          {!user ? (
            <Link
              to="/login"
              className="hidden md:block bg-accent text-bg text-sm font-semibold px-4 py-2 rounded-full hover:bg-accent/90 transition-colors"
            >
              {t('nav.login')}
            </Link>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 hover:text-accent transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-accent text-bg text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-sm font-medium text-foreground leading-tight">{user.name.split(' ').pop()}</span>
                  {tier && tier.tier !== 'none' && (
                    <span className={`text-xs px-1.5 py-0 rounded font-medium leading-tight ${TIER_STYLES[tier.tier]}`}>
                      {tier.emoji} {tier.label}
                    </span>
                  )}
                </div>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-10 w-48 bg-surface border border-surface rounded-xl shadow-xl py-1 z-50">
                  {tier && tier.tier !== 'none' && (
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-foreground hover:bg-bg transition-colors"
                    >
                      {tier.emoji} {t('nav.tier', { label: tier.label })}
                    </Link>
                  )}
                  {isAdmin() && (
                    <Link
                      to="/admin"
                      onClick={() => setDropdownOpen(false)}
                      className="block px-4 py-2 text-sm text-accent hover:bg-bg transition-colors"
                    >
                      {t('nav.admin')}
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-foreground hover:bg-bg transition-colors"
                  >
                    👤 {t('nav.profile')}
                  </Link>
                  <Link
                    to="/orders"
                    onClick={() => setDropdownOpen(false)}
                    className="block px-4 py-2 text-sm text-foreground hover:bg-bg transition-colors"
                  >
                    📦 {t('nav.orders')}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-foreground hover:bg-bg hover:text-accent transition-colors"
                  >
                    {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            className="md:hidden text-foreground"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden bg-surface border-t border-surface px-6 py-4 flex flex-col gap-4">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `text-sm font-medium ${isActive ? 'text-accent' : 'text-foreground'}`}
            >
              {l.label}
            </NavLink>
          ))}
          <button onClick={() => { toggleLang(); setMenuOpen(false) }} className="text-left text-sm font-medium text-muted">
            {i18n.language === 'vi' ? 'English' : 'Tiếng Việt'}
          </button>
          {!user ? (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="text-sm font-medium text-accent">
              {t('nav.login')}
            </Link>
          ) : (
            <button onClick={() => { handleLogout(); setMenuOpen(false) }} className="text-left text-sm font-medium text-foreground">
              {t('nav.logout')} ({user.name})
            </button>
          )}
        </div>
      )}
    </nav>
  )
}
