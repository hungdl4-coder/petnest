import { useState } from 'react'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'

export default function Contact() {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })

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
    </div>
  )
}
