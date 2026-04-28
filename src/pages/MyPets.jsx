import { useState } from 'react'
import { Link } from 'react-router-dom'
import pets from '../data/pets.json'
import SectionTitle from '../components/ui/SectionTitle'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'

const statusBadge = (s) => s === 'done' ? 'muted' : 'accent'
const statusLabel = (s) => s === 'done' ? '✅ Hoàn thành' : '🟡 Đang diễn ra'

export default function MyPets() {
  const [selected, setSelected] = useState(pets[0].id)
  const pet = pets.find((p) => p.id === selected)

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <div className="flex items-end justify-between mb-10">
        <SectionTitle label="Thú cưng" title="Hồ sơ thú cưng" />
        <Link to="/booking"><Button>+ Đặt lịch mới</Button></Link>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Pet selector */}
        <div className="w-full md:w-56 flex-shrink-0">
          <div className="bg-surface rounded-2xl border border-white/5 p-4 flex flex-col gap-2">
            {pets.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={`flex items-center gap-3 p-3 rounded-xl text-left transition-all ${selected === p.id ? 'bg-accent/10 border border-accent/30' : 'hover:bg-bg border border-transparent'}`}
              >
                <img src={p.avatar} alt={p.name} className="w-10 h-10 rounded-full object-cover" />
                <div>
                  <div className="font-medium text-sm text-foreground">{p.name}</div>
                  <div className="text-muted text-xs">{p.species.split(' ').slice(0, 2).join(' ')}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Pet profile */}
        {pet && (
          <div className="flex-1 flex flex-col gap-6">
            <div className="bg-surface rounded-2xl border border-white/5 p-6 flex flex-col sm:flex-row gap-6">
              <img src={pet.avatar} alt={pet.name} className="w-24 h-24 rounded-2xl object-cover" />
              <div className="flex-1">
                <h2 className="font-heading text-3xl font-bold text-foreground mb-1">{pet.name}</h2>
                <p className="text-muted text-sm mb-3">{pet.species}</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[['Tuổi', pet.age], ['Cân nặng', pet.weight], ['Ghi chú', pet.notes], ['Vaccine', pet.vaccineDate]].map(([k, v]) => (
                    <div key={k}>
                      <div className="font-mono text-xs text-muted uppercase">{k}</div>
                      <div className="text-foreground text-sm mt-0.5">{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Service history */}
            <div className="bg-surface rounded-2xl border border-white/5 p-6">
              <h3 className="font-heading text-lg font-bold text-foreground mb-4">Lịch sử dịch vụ</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-muted font-mono text-xs uppercase">
                      <th className="text-left pb-3">Ngày</th>
                      <th className="text-left pb-3">Dịch vụ</th>
                      <th className="text-left pb-3">Nhân viên</th>
                      <th className="text-left pb-3">Trạng thái</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pet.services.map((s, i) => (
                      <tr key={i} className="border-t border-white/5">
                        <td className="py-3 text-muted">{s.date}</td>
                        <td className="py-3 text-foreground">{s.service}</td>
                        <td className="py-3 text-muted">{s.staff}</td>
                        <td className="py-3"><Badge variant={statusBadge(s.status)}>{statusLabel(s.status)}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Vaccine reminder */}
            <div className="bg-accent/5 border border-accent/20 rounded-2xl p-6">
              <h3 className="font-heading text-lg font-bold text-foreground mb-2">⏰ Nhắc nhở</h3>
              <p className="text-muted text-sm">
                Tiêm vaccine tiếp theo: <span className="text-accent font-mono">{pet.vaccineDate}</span>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
