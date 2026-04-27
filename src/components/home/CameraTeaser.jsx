import { Link } from 'react-router-dom'
import Button from '../ui/Button'

export default function CameraTeaser() {
  return (
    <section className="bg-surface border-y border-white/5 py-24">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
        <div>
          <span className="font-mono text-accent text-sm tracking-widest uppercase mb-4 block">📷 Live Camera</span>
          <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-6">
            Xem thú cưng của bạn <span className="text-accent">trực tiếp</span>
          </h2>
          <p className="text-muted leading-relaxed mb-8">
            Camera IMOU tích hợp cho phép bạn theo dõi quá trình grooming và nghỉ ngơi của thú cưng theo thời gian thực. Không cần lo lắng khi xa nhà.
          </p>
          <Link to="/monitor">
            <Button size="lg">Xem camera ngay →</Button>
          </Link>
        </div>

        {/* Mock camera feed */}
        <div className="relative bg-bg rounded-2xl overflow-hidden border border-accent/20 aspect-video">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">🐱</div>
              <p className="font-mono text-muted text-sm">Grooming Room · Cam 1</p>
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
