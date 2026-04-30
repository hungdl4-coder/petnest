import { useTranslation } from 'react-i18next'
import SectionTitle from '../components/ui/SectionTitle'

const TEAM = [
  { name: 'Minh Groomer', roleKey: 'groomer', emoji: '✂️' },
  { name: 'Dr. Lan', roleKey: 'vet', emoji: '🩺' },
  { name: 'Tuấn Manager', roleKey: 'manager', emoji: '📋' },
]

export default function About() {
  const { t } = useTranslation()

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle label={t('about.label')} title={t('about.title')} center />

      <div className="max-w-3xl mx-auto text-center mb-20">
        <p className="text-muted leading-relaxed text-lg">{t('about.desc')}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-20">
        {[['2019', t('about.founded')], ['500+', t('about.petsServed')], ['4.9★', t('about.rating')]].map(([num, label]) => (
          <div key={label} className="bg-surface border border-border rounded-2xl p-8 text-center hover:border-accent/40 transition-all">
            <div className="font-heading text-5xl font-black text-accent mb-2">{num}</div>
            <div className="text-muted">{label}</div>
          </div>
        ))}
      </div>

      <SectionTitle label={t('about.teamLabel')} title={t('about.teamTitle')} center />
      <div className="grid md:grid-cols-3 gap-6">
        {TEAM.map((m) => (
          <div key={m.name} className="bg-surface border border-border rounded-2xl p-8 text-center hover:border-accent/40 transition-all duration-300 hover:-translate-y-1">
            <div className="text-6xl mb-4">{m.emoji}</div>
            <h3 className="font-heading text-xl font-bold text-foreground mb-1">{m.name}</h3>
            <p className="text-muted text-sm">{t(`about.team.${m.roleKey}`)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
