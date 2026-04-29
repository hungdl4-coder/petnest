import { useState } from 'react'
import Button from '../ui/Button'
import services from '../../data/services.json'
import { useAuthStore } from '../../store/authStore'

const TIME_SLOTS = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00']

const defaultForm = {
  guestName: '',
  guestPhone: '',
  service: '',
  petName: '',
  petSpecies: '',
  petWeight: '',
  date: '',
  time: '',
  notes: '',
}

export default function BookingForm() {
  const user = useAuthStore((s) => s.user)
  const isGuest = !user

  const STEPS = isGuest
    ? ['Liên hệ', 'Dịch vụ', 'Thú cưng', 'Ngày & Giờ', 'Ghi chú', 'Xác nhận']
    : ['Dịch vụ', 'Thú cưng', 'Ngày & Giờ', 'Ghi chú', 'Xác nhận']

  const [step, setStep] = useState(0)
  const [form, setForm] = useState(defaultForm)
  const [submitted, setSubmitted] = useState(false)

  const update = (field, val) => setForm((f) => ({ ...f, [field]: val }))

  // contentStep maps current step to content index (guest has extra step 0)
  const contentStep = isGuest ? step : step + 1

  const canNext = () => {
    if (isGuest && step === 0) return !!form.guestName.trim() && !!form.guestPhone.trim()
    if (contentStep === 1) return !!form.service
    if (contentStep === 2) return !!form.petName && !!form.petSpecies
    if (contentStep === 3) return !!form.date && !!form.time
    return true
  }

  function handleSubmit() {
    const booking = {
      id: Date.now(),
      guest: isGuest,
      guestName: isGuest ? form.guestName : undefined,
      guestPhone: isGuest ? form.guestPhone : undefined,
      userId: isGuest ? undefined : user.id,
      userName: isGuest ? form.guestName : user.name,
      service: form.service,
      serviceName: services.find((s) => s.id === form.service)?.name,
      petName: form.petName,
      petSpecies: form.petSpecies,
      petWeight: form.petWeight,
      date: form.date,
      time: form.time,
      notes: form.notes,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    const stored = localStorage.getItem('petnest-bookings')
    const existing = stored ? JSON.parse(stored) : []
    localStorage.setItem('petnest-bookings', JSON.stringify([...existing, booking]))
    setSubmitted(true)
  }

  if (submitted) return (
    <div className="text-center py-20">
      <div className="text-6xl mb-6">✅</div>
      <h2 className="font-heading text-3xl font-bold text-foreground mb-4">Đặt lịch thành công!</h2>
      <p className="text-muted mb-2">Chúng tôi sẽ liên hệ xác nhận trong vòng 30 phút.</p>
      <p className="font-mono text-accent text-sm mb-8">
        {services.find((s) => s.id === form.service)?.name} · {form.date} · {form.time}
      </p>
      <Button onClick={() => { setSubmitted(false); setStep(0); setForm(defaultForm) }}>Đặt lịch khác</Button>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-sm font-bold transition-all flex-shrink-0 ${i < step ? 'bg-accent text-bg' : i === step ? 'bg-accent/20 text-accent border border-accent' : 'bg-surface text-muted border border-white/10'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-xs hidden sm:block ${i === step ? 'text-accent' : 'text-muted'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? 'bg-accent' : 'bg-white/10'}`} />}
          </div>
        ))}
      </div>

      <div className="bg-surface rounded-2xl border border-white/5 p-8">
        {/* Step: Guest contact info */}
        {isGuest && step === 0 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-2">Thông tin liên hệ</h3>
            <p className="text-muted text-sm mb-6">Không cần đăng nhập. Chúng tôi sẽ liên hệ xác nhận qua SĐT.</p>
            <div className="flex flex-col gap-4">
              <div>
                <label className="text-muted text-sm mb-1 block">Họ và tên *</label>
                <input
                  type="text"
                  placeholder="VD: Nguyễn Thị Mai"
                  value={form.guestName}
                  onChange={(e) => update('guestName', e.target.value)}
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="text-muted text-sm mb-1 block">Số điện thoại *</label>
                <input
                  type="tel"
                  placeholder="VD: 0909 123 456"
                  value={form.guestPhone}
                  onChange={(e) => update('guestPhone', e.target.value)}
                  className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step: Service */}
        {contentStep === 1 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Chọn dịch vụ</h3>
            <div className="flex flex-col gap-3">
              {services.map((s) => (
                <label key={s.id} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${form.service === s.id ? 'border-accent bg-accent/5' : 'border-white/10 hover:border-accent/40'}`}>
                  <input type="radio" name="service" value={s.id} checked={form.service === s.id} onChange={() => update('service', s.id)} className="hidden" />
                  <span className="text-3xl">{s.icon}</span>
                  <div className="flex-1">
                    <div className="font-medium text-foreground">{s.name}</div>
                    <div className="text-muted text-sm">{s.price} · {s.duration}</div>
                  </div>
                  {form.service === s.id && <span className="text-accent">✓</span>}
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Step: Pet info */}
        {contentStep === 2 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Thông tin thú cưng</h3>
            <div className="flex flex-col gap-4">
              {[
                { label: 'Tên thú cưng *', field: 'petName', placeholder: 'VD: Mochi' },
                { label: 'Giống loài *', field: 'petSpecies', placeholder: 'VD: Mèo Anh lông ngắn' },
                { label: 'Cân nặng (kg)', field: 'petWeight', placeholder: 'VD: 4.2' },
              ].map(({ label, field, placeholder }) => (
                <div key={field}>
                  <label className="text-muted text-sm mb-1 block">{label}</label>
                  <input
                    type="text" placeholder={placeholder}
                    value={form[field]}
                    onChange={(e) => update(field, e.target.value)}
                    className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent transition-colors"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step: Date & Time */}
        {contentStep === 3 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Chọn ngày & giờ</h3>
            <div className="mb-6">
              <label className="text-muted text-sm mb-1 block">Ngày *</label>
              <input
                type="date"
                value={form.date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => update('date', e.target.value)}
                className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="text-muted text-sm mb-3 block">Giờ *</label>
              <div className="grid grid-cols-3 gap-2">
                {TIME_SLOTS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => update('time', t)}
                    className={`py-2 rounded-lg font-mono text-sm border transition-all ${form.time === t ? 'bg-accent text-bg border-accent' : 'border-white/10 text-muted hover:border-accent/40 hover:text-foreground'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step: Notes */}
        {contentStep === 4 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Ghi chú đặc biệt</h3>
            <textarea
              placeholder="VD: Mochi dị ứng hải sản, sợ máy sấy tóc lớn..."
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              rows={5}
              className="w-full bg-bg border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-accent resize-none"
            />
          </div>
        )}

        {/* Step: Confirm */}
        {contentStep === 5 && (
          <div>
            <h3 className="font-heading text-2xl font-bold text-foreground mb-6">Xác nhận thông tin</h3>
            <div className="flex flex-col gap-3">
              {[
                isGuest && ['Khách hàng', `${form.guestName} · ${form.guestPhone}`],
                ['Dịch vụ', services.find((s) => s.id === form.service)?.name],
                ['Thú cưng', `${form.petName} (${form.petSpecies})${form.petWeight ? ` · ${form.petWeight}kg` : ''}`],
                ['Ngày giờ', `${form.date} · ${form.time}`],
                ['Ghi chú', form.notes || '—'],
              ].filter(Boolean).map(([label, val]) => (
                <div key={label} className="flex justify-between py-3 border-b border-white/5">
                  <span className="text-muted text-sm">{label}</span>
                  <span className="text-foreground text-sm font-medium text-right max-w-[60%]">{val}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 0 ? (
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>← Quay lại</Button>
          ) : <div />}
          {step < STEPS.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext()} className={!canNext() ? 'opacity-40 cursor-not-allowed' : ''}>
              Tiếp theo →
            </Button>
          ) : (
            <Button onClick={handleSubmit}>✅ Xác nhận đặt lịch</Button>
          )}
        </div>
      </div>
    </div>
  )
}
