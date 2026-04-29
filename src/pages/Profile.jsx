import { useAuthStore, getMemberTier } from '../store/authStore'
import { Navigate } from 'react-router-dom'
import SectionTitle from '../components/ui/SectionTitle'

function formatPrice(n) {
  return n.toLocaleString('vi-VN') + 'đ'
}

const TIERS = [
  { key: 'silver',  label: 'Bạc',      emoji: '🥈', threshold: 3_000_000,  discount: 5  },
  { key: 'gold',    label: 'Vàng',      emoji: '🥇', threshold: 8_000_000,  discount: 10 },
  { key: 'diamond', label: 'Kim cương', emoji: '💎', threshold: 15_000_000, discount: 15 },
]

const TIER_BG = {
  silver:  'border-slate-400/40 bg-slate-400/10',
  gold:    'border-yellow-400/40 bg-yellow-400/10',
  diamond: 'border-cyan-400/40 bg-cyan-400/10',
  none:    'border-white/10 bg-surface',
}

const TIER_TEXT = {
  silver:  'text-slate-300',
  gold:    'text-yellow-300',
  diamond: 'text-cyan-300',
  none:    'text-muted',
}

export default function Profile() {
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />

  const info = getMemberTier(user.id)
  const nextTier = TIERS.find((t) => t.threshold > info.spending)
  const prevThreshold = nextTier
    ? (TIERS[TIERS.indexOf(nextTier) - 1]?.threshold ?? 0)
    : TIERS[TIERS.length - 1].threshold

  const progressPct = nextTier
    ? Math.min(100, ((info.spending - prevThreshold) / (nextTier.threshold - prevThreshold)) * 100)
    : 100

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <SectionTitle label="Tài khoản" title="Hồ sơ của bạn" />

      {/* User info */}
      <div className="bg-surface rounded-2xl border border-white/5 p-6 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-accent text-bg text-xl font-bold flex items-center justify-center flex-shrink-0">
          {user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="text-foreground font-semibold text-lg">{user.name}</div>
          <div className="text-muted text-sm">{user.email}</div>
          {user.registeredAt && (
            <div className="text-muted text-xs mt-1">Thành viên từ {user.registeredAt}</div>
          )}
        </div>
      </div>

      {/* Current tier */}
      <div className={`rounded-2xl border p-6 mb-6 ${TIER_BG[info.tier]}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-muted text-xs uppercase font-mono mb-1">Hạng thành viên</div>
            {info.tier === 'none' ? (
              <div className="text-foreground text-2xl font-bold">Chưa có hạng</div>
            ) : (
              <div className={`text-2xl font-bold ${TIER_TEXT[info.tier]}`}>
                {info.emoji} {info.label}
              </div>
            )}
          </div>
          {info.discount > 0 && (
            <div className={`text-3xl font-mono font-bold ${TIER_TEXT[info.tier]}`}>
              -{info.discount * 100}%
            </div>
          )}
        </div>

        <div className="text-muted text-sm mb-3">
          Chi tiêu trong 12 tháng: <span className="text-foreground font-medium">{formatPrice(info.spending)}</span>
        </div>

        {nextTier ? (
          <>
            <div className="w-full bg-bg rounded-full h-2 mb-2">
              <div
                className="h-2 rounded-full bg-accent transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="text-muted text-xs">
              Cần thêm <span className="text-foreground">{formatPrice(nextTier.threshold - info.spending)}</span> để lên hạng {nextTier.emoji} {nextTier.label} (giảm {nextTier.discount}%)
            </div>
          </>
        ) : (
          <div className="text-muted text-xs">Bạn đang ở hạng cao nhất! 🎉</div>
        )}
      </div>

      {/* All tiers overview */}
      <div className="bg-surface rounded-2xl border border-white/5 p-6">
        <div className="text-foreground font-semibold mb-4">Các hạng thành viên</div>
        <div className="flex flex-col gap-3">
          {TIERS.map((t) => (
            <div
              key={t.key}
              className={`flex items-center justify-between p-3 rounded-xl border ${info.tier === t.key ? TIER_BG[t.key] : 'border-white/5 bg-bg'}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{t.emoji}</span>
                <div>
                  <div className={`font-medium text-sm ${info.tier === t.key ? TIER_TEXT[t.key] : 'text-foreground'}`}>
                    {t.label} {info.tier === t.key && '← hiện tại'}
                  </div>
                  <div className="text-muted text-xs">Chi tiêu ≥ {formatPrice(t.threshold)}/năm</div>
                </div>
              </div>
              <div className={`font-mono font-bold text-sm ${info.tier === t.key ? TIER_TEXT[t.key] : 'text-muted'}`}>
                -{t.discount}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
