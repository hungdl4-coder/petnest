import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Footer() {
  const { t } = useTranslation()
  const navLinks = [
    ['/', t('nav.home')],
    ['/shop', t('nav.shop')],
    ['/services', t('nav.services')],
    ['/booking', t('nav.booking')],
    ['/monitor', t('nav.camera')],
    ['/about', t('footer.about')],
  ]

  return (
    <footer className="bg-surface border-t border-border mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="font-heading text-2xl font-bold text-accent mb-3">🐾 PetNest</div>
          <p className="text-muted text-sm leading-relaxed max-w-sm">{t('footer.tagline')}</p>
          <div className="flex gap-4 mt-6">
            {['Facebook', 'Zalo', 'Instagram'].map((s) => (
              <a key={s} href="#" className="font-mono text-xs text-muted hover:text-accent transition-colors border border-muted/30 px-3 py-1.5 rounded-full">
                {s}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold text-foreground mb-4">{t('footer.nav')}</h4>
          <div className="flex flex-col gap-2">
            {navLinks.map(([to, label]) => (
              <Link key={to} to={to} className="text-muted text-sm hover:text-accent transition-colors">{label}</Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold text-foreground mb-4">{t('footer.contact')}</h4>
          <div className="flex flex-col gap-2 text-muted text-sm">
            <p>📍 {t('footer.address')}</p>
            <p>📞 <a href="tel:0901234567" className="hover:text-accent">{t('footer.phone')}</a></p>
            <p>✉️ <a href="mailto:hello@petnest.vn" className="hover:text-accent">{t('footer.email')}</a></p>
            <p className="mt-2 font-mono text-xs">{t('footer.hours')}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-border px-6 py-4 text-center text-muted text-xs">
        {t('footer.copy')}
      </div>
    </footer>
  )
}
