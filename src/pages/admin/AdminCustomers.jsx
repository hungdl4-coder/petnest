import { useState } from 'react'
import { MOCK_USERS } from '../../data/mockUsers'
import { MOCK_PETS_ADMIN } from '../../data/mockPetsAdmin'

const AVATAR_COLORS = [
  'bg-accent/20 text-accent',
  'bg-blue-500/20 text-blue-500',
  'bg-purple-500/20 text-purple-500',
  'bg-green-500/20 text-green-600',
  'bg-orange-500/20 text-orange-500',
]

function getAvatarColor(name) {
  const idx = name.charCodeAt(0) % AVATAR_COLORS.length
  return AVATAR_COLORS[idx]
}

function Avatar({ name, size = 'md' }) {
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const cls = size === 'lg' ? 'w-14 h-14 text-xl' : 'w-9 h-9 text-sm'
  return (
    <div className={`${cls} rounded-full flex items-center justify-center font-bold flex-shrink-0 ${getAvatarColor(name)}`}>
      {initials}
    </div>
  )
}

const PET_SPECIES_ICON = { dog: '🐶', cat: '🐱', rabbit: '🐰', bird: '🐦' }
function petIcon(species) {
  const s = species?.toLowerCase() ?? ''
  if (s.includes('chó') || s.includes('dog')) return '🐶'
  if (s.includes('mèo') || s.includes('cat')) return '🐱'
  if (s.includes('thỏ') || s.includes('rabbit')) return '🐰'
  return '🐾'
}

export default function AdminCustomers() {
  const [search, setSearch]     = useState('')
  const [selected, setSelected] = useState(null)

  const customers = MOCK_USERS.filter((u) => u.role === 'customer')
  const filtered  = customers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  )

  const selectedPets = selected ? MOCK_PETS_ADMIN.filter((p) => p.ownerId === selected.id) : []

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">👥 Khách hàng</h1>

      {/* Search */}
      <div className="bg-surface border border-border rounded-xl p-4 mb-4 flex items-center gap-3">
        <span className="text-muted">🔍</span>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm theo tên hoặc email..."
          className="flex-1 bg-transparent text-sm text-foreground placeholder-muted focus:outline-none"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-muted hover:text-foreground text-xs">✕</button>
        )}
      </div>

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg/50">
              {['Khách hàng', 'Email', 'Ngày đăng ký', 'Thú cưng', 'Đơn hàng'].map((h) => (
                <th key={h} className="text-left text-xs text-muted font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr
                key={u.id}
                onClick={() => setSelected(u)}
                className="border-b border-border/50 hover:bg-bg/40 cursor-pointer transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} />
                    <span className="font-medium text-foreground">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted text-xs">{u.email}</td>
                <td className="px-4 py-3 text-muted text-xs font-mono">{u.registeredAt}</td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full font-medium">
                    🐾 {u.petCount ?? 0}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-xs bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full font-medium">
                    📦 {u.orderCount ?? 0}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted text-sm">
                  Không tìm thấy khách hàng nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={() => setSelected(null)}>
          <div
            className="bg-surface border border-border rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-4">
                <Avatar name={selected.name} size="lg" />
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{selected.name}</h2>
                  <p className="text-sm text-muted">{selected.email}</p>
                  <p className="text-xs text-muted mt-0.5 font-mono">Thành viên từ {selected.registeredAt}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="text-muted hover:text-foreground mt-1">✕</button>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="bg-bg rounded-xl p-3 border border-border text-center">
                <p className="text-2xl font-bold text-accent">{selected.orderCount ?? 0}</p>
                <p className="text-xs text-muted mt-0.5">Đơn hàng</p>
              </div>
              <div className="bg-bg rounded-xl p-3 border border-border text-center">
                <p className="text-2xl font-bold text-accent">{selectedPets.length}</p>
                <p className="text-xs text-muted mt-0.5">Thú cưng</p>
              </div>
            </div>

            {/* Pets */}
            <h3 className="text-sm font-semibold text-foreground mb-3">Thú cưng</h3>
            {selectedPets.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-3xl mb-1">🐾</p>
                <p className="text-sm text-muted">Chưa có thú cưng</p>
              </div>
            ) : (
              <div className="space-y-2">
                {selectedPets.map((pet) => (
                  <div key={pet.id} className="bg-bg rounded-xl px-4 py-3 border border-border flex items-center gap-3">
                    <span className="text-xl">{petIcon(pet.species ?? pet.breed)}</span>
                    <div>
                      <p className="text-foreground font-medium text-sm">{pet.name}</p>
                      <p className="text-muted text-xs">{pet.breed} · {pet.age} tuổi · {pet.weight}kg</p>
                    </div>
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
