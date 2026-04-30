import { useTranslation } from 'react-i18next'
import { useAuthStore, getMemberTier } from '../store/authStore'
import { Navigate } from 'react-router-dom'
import SectionTitle from '../components/ui/SectionTitle'

function formatPrice(n) { return n.toLocaleString('vi-VN') + 'đ' }

const TIERS = [
  { key: 'silver',  label: 'Bạc',      emoji: '🥈', threshold: 3_000_000,  discount: 5  },
  { key: 'gold',    label: 'Vàng',      emoji: '🥇', threshold: 8_000_000,  discount: 10 },
  { key: 'diamond', label: 'Kim cương', emoji: '💎', threshold: 15_000_000, discount: 15 },
]

const TIER_BG = {
  silver:  'border-slate-400/40 bg-slate-400/10',
  gold:    'border-yellow-400/40 bg-yellow-400/10',
  diamond: 'border-cyan-400/40 bg-cyan-400/10',
  none:    'border-border bg-surface',
}
const TIER_TEXT = {
  silver:  'text-slate-300',
  gold:    'text-yellow-300',
  diamond: 'text-cyan-300',
  none:    'text-muted',
}

export default function Profile() {
  const { t } = useTranslation()
  const user = useAuthStore((s) => s.user)
  if (!user) return <Navigate to="/login" replace />

  const info = getMemberTier(user.id)
  const nextTier = TIERS.find((t2) => t2.threshold > info.spending)
  const prevThreshold = nextTier ? (TIERS[TIERS.indexOf(nextTier) - 1]?.threshold ?? 0) : TIERS[TIERS.length - 1].threshold
  const progressPct = nextTier
    ? Math.min(100, ((info.spending - prevThreshold) / (nextTier.threshold - prevThreshold)) * 100)
    : 100

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <SectionTitle label={t('profile.label')} title={t('profile.title')} />

      <div className="bg-surface rounded-2xl border border-border p-6 mb-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full flex-shrink-0 overflow-hidden">
          {user.photoURL ? (
            <img src={user.photoURL} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
          ) : (
            <div className="w-full h-full bg-accent text-bg text-xl font-bold flex items-center justify-center">
              {user.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <div className="text-foreground font-semibold text-lg">{user.name}</div>
          <div className="text-muted text-sm">{user.email}</div>
          {user.registeredAt && (
            <div className="text-muted text-xs mt-1">{t('profile.memberSince', { date: user.registeredAt })}</div>
          )}
        </div>
      </div>

      <div className={`rounded-2xl border p-6 mb-6 ${TIER_BG[info.tier]}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-muted text-xs uppercase font-mono mb-1">{t('profile.tierLabel')}</div>
            {info.tier === 'none' ? (
              <div className="text-foreground text-2xl font-bold">{t('profile.noTier')}</div>
            ) : (
              <div className={`text-2xl font-bold ${TIER_TEXT[info.tier]}`}>{info.emoji} {info.label}</div>
            )}
          </div>
          {info.discount > 0 && (
            <div className={`text-3xl font-mono font-bold ${TIER_TEXT[info.tier]}`}>-{info.discount * 100}%</div>
          )}
        </div>

        <div className="text-muted text-sm mb-3">
          {t('profile.spending')} <span className="text-foreground font-medium">{formatPrice(info.spending)}</span>
        </div>

        {nextTier ? (
          <>
            <div className="w-full bg-bg rounded-full h-2 mb-2">
              <div className="h-2 rounded-full bg-accent transition-all duration-500" style={{ width: `${progressPct}%` }} />
            </div>
            <div className="text-muted text-xs">
              {t('profile.toNextTier', { amount: formatPrice(nextTier.threshold - info.spending), emoji: nextTier.emoji, label: nextTier.label, discount: nextTier.discount })}
            </div>
          </>
        ) : (
          <div className="text-muted text-xs">{t('profile.topTier')}</div>
        )}
      </div>

      <div className="bg-surface rounded-2xl border border-border p-6">
        <div className="text-foreground font-semibold mb-4">{t('profile.allTiers')}</div>
        <div className="flex flex-col gap-3">
          {TIERS.map((tier) => (
            <div key={tier.key}
              className={`flex items-center justify-between p-3 rounded-xl border ${info.tier === tier.key ? TIER_BG[tier.key] : 'border-border bg-bg'}`}>
              <div className="flex items-center gap-3">
                <span className="text-xl">{tier.emoji}</span>
                <div>
                  <div className={`font-medium text-sm ${info.tier === tier.key ? TIER_TEXT[tier.key] : 'text-foreground'}`}>
                    {tier.label} {info.tier === tier.key && t('profile.currentBadge')}
                  </div>
                  <div className="text-muted text-xs">{t('profile.spendingThreshold', { amount: formatPrice(tier.threshold) })}</div>
                </div>
              </div>
              <div className={`font-mono font-bold text-sm ${info.tier === tier.key ? TIER_TEXT[tier.key] : 'text-muted'}`}>
                -{tier.discount}%
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
