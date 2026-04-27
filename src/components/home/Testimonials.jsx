import testimonials from '../../data/testimonials.json'
import SectionTitle from '../ui/SectionTitle'

export default function Testimonials() {
  return (
    <section className="bg-surface border-t border-white/5 py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-12">
        <SectionTitle label="Đánh giá" title="Khách hàng nói gì?" center />
      </div>
      <div className="flex gap-5 overflow-x-auto pb-4 px-6 snap-x" style={{ scrollbarWidth: 'none' }}>
        {[...testimonials, ...testimonials].map((t, i) => (
          <div key={`${t.id}-${i}`} className="bg-bg border border-white/5 rounded-2xl p-6 min-w-[300px] max-w-[320px] snap-start flex-shrink-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center font-mono text-accent text-sm font-bold">
                {t.avatar}
              </div>
              <div>
                <div className="font-medium text-sm text-foreground">{t.name}</div>
                <div className="text-muted text-xs">{t.pet}</div>
              </div>
            </div>
            <p className="text-muted text-sm leading-relaxed">"{t.text}"</p>
            <div className="mt-3 text-accent text-sm">{'⭐'.repeat(t.rating)}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
