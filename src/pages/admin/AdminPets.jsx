import { useState } from 'react'
import { MOCK_PETS_ADMIN } from '../../data/mockPetsAdmin'
import DataTable from '../../components/admin/DataTable'

const VACCINE_COLORS = { valid: 'text-green-400', expiring: 'text-yellow-400', expired: 'text-red-400' }
const VACCINE_LABELS = { valid: 'Còn hạn', expiring: 'Sắp hết hạn', expired: 'Đã hết hạn' }

export default function AdminPets() {
  const [selected, setSelected] = useState(null)

  const columns = [
    { key: 'name', label: 'Tên' },
    { key: 'species', label: 'Loài' },
    { key: 'breed', label: 'Giống' },
    { key: 'age', label: 'Tuổi', render: (v) => `${v} tuổi` },
    { key: 'ownerName', label: 'Chủ sở hữu' },
    {
      key: 'vaccineStatus', label: 'Vaccine',
      render: (v) => (
        <span className={`${VACCINE_COLORS[v]} text-xs font-medium`}>
          {v === 'expiring' && '⚠️ '}{VACCINE_LABELS[v]}
        </span>
      ),
    },
  ]

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Thú cưng</h1>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <DataTable columns={columns} rows={MOCK_PETS_ADMIN} onRowClick={setSelected} />
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setSelected(null)}>
          <div className="bg-surface border border-surface rounded-2xl p-6 w-full max-w-xl max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">{selected.name}</h2>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-foreground">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-5 text-sm">
              {[
                ['Loài', selected.species], ['Giống', selected.breed],
                ['Tuổi', `${selected.age} tuổi`], ['Cân nặng', `${selected.weight} kg`],
                ['Chủ sở hữu', selected.ownerName], ['Vaccine tiếp theo', selected.nextVaccineDate],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-xs text-muted">{k}</p>
                  <p className="text-foreground">{v}</p>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-2">Lịch sử cân nặng</h3>
            <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
              {selected.weightHistory.map((w, i) => (
                <div key={i} className="bg-bg rounded-lg px-3 py-2 text-center shrink-0">
                  <p className="text-xs text-muted">{w.date}</p>
                  <p className="text-accent font-bold">{w.weight}kg</p>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-2">Lịch sử tiêm phòng</h3>
            <div className="space-y-2 mb-5">
              {selected.vaccineHistory.map((v, i) => (
                <div key={i} className="bg-bg rounded-lg px-3 py-2 text-sm">
                  <p className="text-foreground">{v.vaccine}</p>
                  <p className="text-xs text-muted">{v.date} — {v.doctor}</p>
                </div>
              ))}
            </div>

            <h3 className="text-sm font-semibold text-foreground mb-2">Lịch sử khám bệnh</h3>
            {selected.medicalHistory.length === 0 ? (
              <p className="text-sm text-muted">Chưa có lịch sử khám</p>
            ) : (
              <div className="space-y-2">
                {selected.medicalHistory.map((m, i) => (
                  <div key={i} className="bg-bg rounded-lg px-3 py-2 text-sm">
                    <p className="text-foreground font-medium">{m.date}</p>
                    <p className="text-muted text-xs">Triệu chứng: {m.symptoms}</p>
                    <p className="text-muted text-xs">Kết quả: {m.result}</p>
                    <p className="text-muted text-xs">Đơn thuốc: {m.prescription}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
