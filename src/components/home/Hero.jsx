import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import Button from '../ui/Button'

export default function Hero() {
  const titleRef = useRef(null)

  useEffect(() => {
    const el = titleRef.current
    if (!el) return
    el.style.opacity = '0'
    el.style.transform = 'translateY(30px)'
    setTimeout(() => {
      el.style.transition = 'opacity 0.8s ease, transform 0.8s ease'
      el.style.opacity = '1'
      el.style.transform = 'translateY(0)'
    }, 100)
  }, [])

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-bg">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-danger/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-32 grid md:grid-cols-2 gap-16 items-center">
        <div ref={titleRef}>
          <span className="font-mono text-accent text-sm tracking-widest uppercase mb-6 block">
            🐾 Cửa hàng thú cưng cao cấp
          </span>
          <h1 className="font-heading text-6xl md:text-7xl font-black text-foreground leading-tight mb-6">
            Yêu thương<br />
            <span className="text-accent">thú cưng</span><br />
            của bạn
          </h1>
          <p className="text-muted text-lg leading-relaxed mb-8 max-w-md">
            Grooming chuyên nghiệp, hotel 5 sao và camera giám sát trực tiếp — tất cả trong một nơi.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/services">
              <Button size="lg">Khám phá dịch vụ</Button>
            </Link>
            <Link to="/monitor">
              <Button size="lg" variant="outline">📷 Xem camera live</Button>
            </Link>
          </div>

          <div className="flex gap-8 mt-12">
            {[['500+', 'Khách hàng'], ['3', 'Dịch vụ'], ['4.9★', 'Đánh giá']].map(([num, label]) => (
              <div key={label}>
                <div className="font-heading text-2xl font-bold text-accent">{num}</div>
                <div className="text-muted text-sm">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating pet cards */}
        <div className="relative hidden md:block h-96">
          {[
            { emoji: '🐱', name: 'Mochi', top: '10%', left: '20%', delay: '0s' },
            { emoji: '🐶', name: 'Buddy', top: '40%', left: '60%', delay: '0.5s' },
            { emoji: '🐰', name: 'Snowy', top: '70%', left: '10%', delay: '1s' },
          ].map((pet) => (
            <div
              key={pet.name}
              className="absolute bg-surface border border-accent/20 rounded-2xl px-4 py-3 flex items-center gap-3"
              style={{ top: pet.top, left: pet.left, animation: `float 3s ease-in-out infinite`, animationDelay: pet.delay }}
            >
              <span className="text-3xl">{pet.emoji}</span>
              <div>
                <div className="font-heading text-sm font-semibold text-foreground">{pet.name}</div>
                <div className="font-mono text-xs text-accent">● Online</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>
    </section>
  )
}
