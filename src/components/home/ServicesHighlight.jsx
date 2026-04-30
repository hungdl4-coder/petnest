import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import services from '../../data/services.json'
import SectionTitle from '../ui/SectionTitle'
import Button from '../ui/Button'

export default function ServicesHighlight() {
  const { t } = useTranslation()

  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <SectionTitle
        label={t('servicesHighlight.label')}
        title={t('servicesHighlight.title')}
        subtitle={t('servicesHighlight.subtitle')}
        center
      />
      <div className="grid md:grid-cols-3 gap-6">
        {services.map((s) => (
          <div
            key={s.id}
            className="bg-surface border border-border hover:border-accent/40 rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_30px_rgba(124,245,162,0.08)]"
          >
            <div className="text-5xl mb-5">{s.icon}</div>
            <h3 className="font-heading text-xl font-bold text-foreground mb-2">{t(`services_data.${s.id}.name`)}</h3>
            <p className="text-muted text-sm leading-relaxed mb-4">{t(`services_data.${s.id}.description`)}</p>
            <div className="font-mono text-accent text-sm mb-6">{t(`services_data.${s.id}.price`)}</div>
            <ul className="flex flex-col gap-1 mb-6">
              {t(`services_data.${s.id}.features`, { returnObjects: true }).map((f) => (
                <li key={f} className="text-muted text-sm flex items-center gap-2">
                  <span className="text-accent text-xs">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link to="/booking">
              <Button variant="outline" size="sm">{t('servicesHighlight.bookNow')}</Button>
            </Link>
          </div>
        ))}
      </div>
    </section>
  )
}
