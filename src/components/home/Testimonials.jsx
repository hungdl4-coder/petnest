import { useTranslation } from 'react-i18next'
import testimonials from '../../data/testimonials.json'
import SectionTitle from '../ui/SectionTitle'

export default function Testimonials() {
  const { t } = useTranslation()

  return (
    <section className="bg-surface border-t border-border py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <SectionTitle label={t('testimonials.label')} title={t('testimonials.title')} center />
      </div>
      <div className="flex gap-5 overflow-x-auto pb-4 px-6 snap-x" style={{ scrollbarWidth: 'none' }}>
        {[...testimonials, ...testimonials].map((t2, i) => (
          <div key={`${t2.id}-${i}`} className="bg-bg border border-border rounded-2xl p-6 min-w-[300px] max-w-[320px] snap-start flex-shrink-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-mono text-accent text-sm font-bold">
                {t2.avatar}
              </div>
              <div>
                <div className="font-medium text-sm text-foreground">{t2.name}</div>
                <div className="text-muted text-xs">{t2.pet}</div>
              </div>
            </div>
            <p className="text-muted text-sm leading-relaxed">"{t2.text}"</p>
            <div className="mt-3 text-accent text-sm">{'⭐'.repeat(t2.rating)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
