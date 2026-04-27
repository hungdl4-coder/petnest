import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-surface border-t border-white/5 mt-20">
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="font-heading text-2xl font-bold text-accent mb-3">🐾 PetNest</div>
          <p className="text-muted text-sm leading-relaxed max-w-sm">
            Cửa hàng thú cưng cao cấp — Nơi mỗi thú cưng đều được yêu thương và chăm sóc tận tình.
          </p>
          <div className="flex gap-4 mt-6">
            {['Facebook', 'Zalo', 'Instagram'].map((s) => (
              <a key={s} href="#" className="font-mono text-xs text-muted hover:text-accent transition-colors border border-muted/30 px-3 py-1.5 rounded-full">
                {s}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold text-foreground mb-4">Điều hướng</h4>
          <div className="flex flex-col gap-2">
            {[['/', 'Trang chủ'], ['/shop', 'Shop'], ['/services', 'Dịch vụ'], ['/booking', 'Đặt lịch'], ['/monitor', 'Camera'], ['/about', 'Về chúng tôi']].map(([to, label]) => (
              <Link key={to} to={to} className="text-muted text-sm hover:text-accent transition-colors">{label}</Link>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-heading font-semibold text-foreground mb-4">Liên hệ</h4>
          <div className="flex flex-col gap-2 text-muted text-sm">
            <p>📍 123 Đường Nguyễn Huệ, Q1, TP.HCM</p>
            <p>📞 <a href="tel:0901234567" className="hover:text-accent">0901 234 567</a></p>
            <p>✉️ <a href="mailto:hello@petnest.vn" className="hover:text-accent">hello@petnest.vn</a></p>
            <p className="mt-2 font-mono text-xs">Mở cửa: 8:00 – 20:00 hàng ngày</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 px-6 py-4 text-center text-muted text-xs">
        © 2026 PetNest. All rights reserved.
      </div>
    </footer>
  )
}
