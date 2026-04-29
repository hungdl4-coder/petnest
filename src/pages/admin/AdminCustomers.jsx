import { useState } from 'react'
import { MOCK_USERS } from '../../data/mockUsers'
import { MOCK_PETS_ADMIN } from '../../data/mockPetsAdmin'
import DataTable from '../../components/admin/DataTable'

export default function AdminCustomers() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  const customers = MOCK_USERS.filter((u) => u.role === 'customer')
  const filtered = customers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { key: 'name', label: 'Tên' },
    { key: 'email', label: 'Email' },
    { key: 'registeredAt', label: 'Ngày đăng ký' },
    { key: 'petCount', label: 'Thú cưng', render: (v) => <span className="text-accent">{v}</span> },
    { key: 'orderCount', label: 'Đơn hàng', render: (v) => <span className="text-blue-400">{v}</span> },
  ]

  const selectedPets = selected ? MOCK_PETS_ADMIN.filter((p) => p.ownerId === selected.id) : []

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Khách hàng</h1>

      <div className="bg-surface border border-surface rounded-xl p-5 mb-4">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên hoặc email..."
          className="w-full max-w-sm bg-bg border border-surface rounded-lg px-4 py-2 text-sm text-foreground placeholder-muted focus:outline-none focus:border-accent"
        />
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <DataTable columns={columns} rows={filtered} onRowClick={setSelected} />
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setSelected(null)}>
          <div className="bg-surface border border-surface rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-foreground">{selected.name}</h2>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-foreground">✕</button>
            </div>
            <p className="text-sm text-muted mb-1">{selected.email}</p>
            <p className="text-sm text-muted mb-4">Đăng ký: {selected.registeredAt}</p>

            <h3 className="text-sm font-semibold text-foreground mb-3">Thú cưng ({selectedPets.length})</h3>
            {selectedPets.length === 0 ? (
              <p className="text-sm text-muted">Chưa có thú cưng</p>
            ) : (
              <div className="space-y-2">
                {selectedPets.map((pet) => (
                  <div key={pet.id} className="bg-bg rounded-lg px-4 py-3 text-sm">
                    <p className="text-foreground font-medium">{pet.name} — {pet.breed}</p>
                    <p className="text-muted text-xs">{pet.age} tuổi · {pet.weight}kg</p>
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
