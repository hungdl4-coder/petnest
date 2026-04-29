import { useState } from 'react'
import { Link } from 'react-router-dom'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'
import { useAuthStore } from '../store/authStore'

export default function Contact() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const user = useAuthStore((s) => s.user)
  const [rating, setRating] = useState(0)
  const [feedbackText, setFeedbackText] = useState('')
  const [feedbackSent, setFeedbackSent] = useState(false)

  function handleFeedbackSubmit(e) {
    e.preventDefault()
    if (rating === 0) return
    const stored = localStorage.getItem('petnest-feedbacks')
    const existing = stored ? JSON.parse(stored) : []
    const newFeedback = {
      id: Date.now(),
      userId: user.id,
      userName: user.name,
      avatar: user.name.split(' ').map((w) => w[0]).join('').slice(0, 3).toUpperCase(),
      rating,
      content: feedbackText,
      date: new Date().toISOString().split('T')[0],
      read: false,
    }
    localStorage.setItem('petnest-feedbacks', JSON.stringify([...existing, newFeedback]))
    setFeedbackSent(true)
  }

  const update = (f, v) => setForm((p) => ({ ...p, [f]: v }))

  if (sent) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-5xl mb-4">✉️</div>
        <h2 className="font-heading text-2xl font-bold text-foreground mb-2">Gửi thành công!</h2>
        <p className="text-muted">Chúng tôi sẽ phản hồi trong vòng 24 giờ.</p>
        <button onClick={() => setSent(false)} className="mt-6 text-accent hover:underline text-sm">← Gửi tin nhắn khác</button>
      </div>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <SectionTitle label="Liên hệ" title="Chúng tôi luôn sẵn sàng lắng nghe" center />
      <div className="grid md:grid-cols-2 gap-12">
        <div>
          {[
            ['📍', 'Địa chỉ', '123 Đường Nguyễn Huệ, Q1, TP.HCM'],
            ['📞', 'Điện thoại', '0901 234 567'],
            ['✉️', 'Email', 'hello@petnest.vn'],
            ['🕐', 'Giờ mở cửa', 'Thứ 2 – Chủ nhật: 8:00 – 20:00'],
          ].map(([icon, label, val]) => (
            <div key={label} className="flex gap-4 mb-6">
              <span className="text-2xl">{icon}</span>
              <div>
                <div className="font-mono text-xs text-muted uppercase">{label}</div>
                <div className="text-foreground">{val}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-surface rounded-2xl border border-white/5 p-8">
          <div className="flex flex-col gap-4">
            {[
              { field: 'name', label: 'Họ tên', type: 'text' },
              { field: 'email', label: 'Email', type: 'email' },
              { field: 'phone', label: 'Số điện thoại', type: 'tel' },
            ].map(({ field, label, type }) => (
              <div key={field}>
                <label className="text-muted text-sm mb-1 block">{label}</label>
                <input
                  type={type}
                  value={form[field]}
                  onChange={(e) => update(field, e.target.value)}
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
            ))}
            <div>
              <label className="text-muted text-sm mb-1 block">Tin nhắn</label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => update('message', e.target.value)}
                className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent resize-none"
              />
            </div>
            <Button onClick={() => setSent(true)}>Gửi tin nhắn</Button>
          </div>
        </div>
      </div>
      <section className="mt-20 pt-12 border-t border-surface">
        <SectionTitle label="Đánh giá" title="Gửi đánh giá của bạn" center />
        {!user ? (
          <div className="max-w-md mx-auto bg-surface border border-surface rounded-xl p-6 text-center">
            <p className="text-muted text-sm mb-4">Vui lòng đăng nhập để gửi đánh giá</p>
            <Link to="/login" className="bg-accent text-bg text-sm font-semibold px-6 py-2 rounded-full hover:bg-accent/90 transition-colors">
              Đăng nhập để đánh giá
            </Link>
          </div>
        ) : feedbackSent ? (
          <div className="max-w-md mx-auto bg-surface border border-accent/30 rounded-xl p-6 text-center">
            <p className="text-accent text-3xl mb-2">✓</p>
            <p className="text-foreground font-medium">Cảm ơn bạn đã gửi đánh giá!</p>
          </div>
        ) : (
          <form onSubmit={handleFeedbackSubmit} className="max-w-md mx-auto bg-surface border border-surface rounded-xl p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Đánh giá của bạn</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-2xl transition-colors ${star <= rating ? 'text-yellow-400' : 'text-surface hover:text-yellow-400/50'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Nội dung</label>
              <textarea
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                required
                rows={4}
                placeholder="Chia sẻ trải nghiệm của bạn..."
                className="w-full bg-bg border border-surface rounded-lg px-4 py-3 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent resize-none"
              />
            </div>
            <button
              type="submit"
              disabled={rating === 0}
              className="bg-accent text-bg text-sm font-semibold px-6 py-2 rounded-full hover:bg-accent/90 transition-colors disabled:opacity-50"
            >
              Gửi đánh giá
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
