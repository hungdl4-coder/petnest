import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import Button from '../ui/Button'

export default function CameraTeaser() {
  const { t } = useTranslation()

  return (
    <section className="bg-surface border-y border-border py-24">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
        <div>
          <span className="font-mono text-accent text-sm tracking-widest uppercase mb-4 block">{t('camera.label')}</span>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-6">
            {t('camera.title1')} <span className="text-accent">{t('camera.title2')}</span>
          </h2>
          <p className="text-muted leading-relaxed mb-8">{t('camera.desc')}</p>
          <Link to="/monitor">
            <Button size="lg">{t('camera.cta')}</Button>
          </Link>
        </div>

        <div className="relative bg-bg rounded-2xl overflow-hidden border border-accent/20 aspect-video">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">🐱</div>
              <p className="font-mono text-muted text-sm">{t('camera.room')}</p>
            </div>
          </div>
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-danger animate-pulse" />
            <span className="font-mono text-xs text-danger">LIVE</span>
          </div>
          <div className="absolute bottom-3 right-3 font-mono text-xs text-muted">
            PetNest · {new Date().toLocaleTimeString('vi-VN')}
          </div>
        </div>
      </div>
    </section>
  )
}
