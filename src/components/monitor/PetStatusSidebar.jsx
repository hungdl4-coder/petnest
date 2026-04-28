const STATUS_EMOJI = { 'Đang tắm': '🚿', 'Nghỉ ngơi': '😴', 'Đang sấy': '💨', 'Ăn uống': '🍽️', 'Vui chơi': '⚽' }

const pets = [
  { name: 'Mochi', species: 'Mèo Anh lông ngắn', status: 'Đang tắm', progress: 65, staff: 'Minh', color: '#7CF5A2' },
  { name: 'Buddy', species: 'Chó Golden', status: 'Nghỉ ngơi', progress: 100, staff: '—', color: '#FF6B6B' },
]

export default function PetStatusSidebar() {
  return (
    <div className="w-full md:w-72 flex-shrink-0">
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h3 className="font-heading font-semibold text-foreground mb-4">Thú cưng tại store</h3>
        <div className="flex flex-col gap-4">
          {pets.map((pet) => (
            <div key={pet.name} className="bg-bg rounded-xl p-4 border border-white/5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl" style={{ background: pet.color + '22' }}>
                  {STATUS_EMOJI[pet.status] || '🐾'}
                </div>
                <div>
                  <div className="font-medium text-sm text-foreground">{pet.name}</div>
                  <div className="text-muted text-xs">{pet.species}</div>
                </div>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs" style={{ color: pet.color }}>{pet.status}</span>
                <span className="font-mono text-xs text-muted">{pet.progress}%</span>
              </div>
              <div className="w-full bg-bg rounded-full h-1.5 mb-2 border border-white/5">
                <div className="h-1.5 rounded-full transition-all" style={{ width: `${pet.progress}%`, background: pet.color }} />
              </div>
              {pet.staff !== '—' && <p className="text-muted text-xs">Nhân viên: {pet.staff}</p>}
            </div>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-white/5">
          <h4 className="font-mono text-xs text-muted uppercase tracking-wider mb-3">Thông báo</h4>
          <div className="flex flex-col gap-2">
            {[
              { msg: 'Mochi đã tắm xong, đang sấy lông!', time: '5 phút trước', color: '#7CF5A2' },
              { msg: 'Buddy đã ăn bữa trưa xong.', time: '1 giờ trước', color: '#FF6B6B' },
            ].map((n, i) => (
              <div key={i} className="text-xs p-2 rounded-lg bg-surface border border-white/5">
                <p style={{ color: n.color }}>{n.msg}</p>
                <p className="text-muted mt-0.5">{n.time}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
