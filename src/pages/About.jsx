import SectionTitle from '../components/ui/SectionTitle'

const TEAM = [
  { name: 'Minh Groomer', role: 'Trưởng nhóm Grooming', emoji: '✂️' },
  { name: 'Dr. Lan', role: 'Bác sĩ Thú y', emoji: '🩺' },
  { name: 'Tuấn Manager', role: 'Quản lý Cửa hàng', emoji: '📋' },
]

export default function About() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle label="Về chúng tôi" title="Câu chuyện PetNest" center />

      <div className="max-w-3xl mx-auto text-center mb-20">
        <p className="text-muted leading-relaxed text-lg">
          PetNest ra đời từ tình yêu với động vật và mong muốn mang đến dịch vụ chăm sóc thú cưng chất lượng cao nhất tại TP.HCM.
          Với hơn 5 năm kinh nghiệm, chúng tôi đã chăm sóc hơn 500 thú cưng và xây dựng được cộng đồng pet parent gắn bó.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-20">
        {[['2019', 'Năm thành lập'], ['500+', 'Thú cưng đã chăm sóc'], ['4.9★', 'Điểm đánh giá trung bình']].map(([num, label]) => (
          <div key={label} className="bg-surface border border-white/5 rounded-2xl p-8 text-center hover:border-accent/40 transition-all">
            <div className="font-heading text-5xl font-black text-accent mb-2">{num}</div>
            <div className="text-muted">{label}</div>
          </div>
        ))}
      </div>

      <SectionTitle label="Đội ngũ" title="Những người chăm sóc thú cưng của bạn" center />
      <div className="grid md:grid-cols-3 gap-6">
        {TEAM.map((m) => (
          <div key={m.name} className="bg-surface border border-white/5 rounded-2xl p-8 text-center hover:border-accent/40 transition-all duration-300 hover:-translate-y-1">
            <div className="text-6xl mb-4">{m.emoji}</div>
            <h3 className="font-heading text-xl font-bold text-foreground mb-1">{m.name}</h3>
            <p className="text-muted text-sm">{m.role}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
