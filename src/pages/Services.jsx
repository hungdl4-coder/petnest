import { Link } from 'react-router-dom'
import services from '../data/services.json'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'

export default function Services() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle
        label="Dịch vụ"
        title="Chăm sóc toàn diện cho thú cưng"
        subtitle="Đội ngũ chuyên nghiệp, không gian hiện đại, giám sát 24/7."
        center
      />

      <div className="flex flex-col gap-20">
        {services.map((s, i) => (
          <div key={s.id} className={`grid md:grid-cols-2 gap-10 items-center`}>
            <div className={i % 2 === 1 ? 'md:order-2' : ''}>
              <div className="text-6xl mb-4">{s.icon}</div>
              <h2 className="font-heading text-3xl font-bold text-foreground mb-2">{s.name}</h2>
              <p className="font-mono text-accent text-sm mb-4">{s.tagline}</p>
              <p className="text-muted leading-relaxed mb-6">{s.description}</p>
              <ul className="grid grid-cols-2 gap-2 mb-6">
                {s.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted">
                    <span className="text-accent">✓</span> {f}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-4 mb-6">
                <span className="font-mono text-accent">{s.price}</span>
                <span className="text-muted text-sm">·</span>
                <span className="text-muted text-sm">{s.duration}</span>
              </div>
              <Link to="/booking"><Button>Đặt lịch {s.name}</Button></Link>
            </div>
            <div className={`bg-surface rounded-2xl border border-white/5 aspect-video flex items-center justify-center text-8xl ${i % 2 === 1 ? 'md:order-1' : ''}`}>
              {s.icon}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
