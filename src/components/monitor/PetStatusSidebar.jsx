// src/components/monitor/PetStatusSidebar.jsx
import { useTranslation } from 'react-i18next'
import { MOOD_MAP } from './useSimulation'

export default function PetStatusSidebar({ pets, metrics, feed }) {
  const { t } = useTranslation()

  return (
    <div className="w-full md:w-80 flex-shrink-0 flex flex-col gap-4">

      {/* Pet Status Cards */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h3 className="font-heading font-semibold text-foreground mb-4">{t('sidebar.title')}</h3>
        <div className="flex flex-col gap-4">
          {pets.length === 0 && (
            <p className="text-muted text-xs text-center py-4">Không có thú cưng</p>
          )}
          {pets.map((pet) => {
            const mood = MOOD_MAP[pet.mood] || MOOD_MAP.relaxing
            const progress = pet.stateDuration > 0
              ? Math.round(((pet.stateDuration - pet.stateTimer) / pet.stateDuration) * 100)
              : 0
            return (
              <div key={pet.id} className="bg-bg rounded-xl p-4 border border-white/5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-xl"
                    style={{ background: pet.color + '22' }}>
                    {pet.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm text-foreground">{pet.name}</div>
                    <div className="text-muted text-xs truncate">{pet.species}</div>
                  </div>
                  <div className="text-lg" title={mood.label}>{mood.emoji}</div>
                </div>

                {/* State badge + progress */}
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded-full border"
                    style={{ color: pet.color, borderColor: pet.color + '44', background: pet.color + '11' }}>
                    {pet.stateLabel}
                  </span>
                  <span className="font-mono text-xs text-muted">{progress}%</span>
                </div>
                <div className="w-full bg-bg rounded-full h-1.5 border border-white/5">
                  <div className="h-1.5 rounded-full transition-all duration-1000"
                    style={{ width: `${progress}%`, background: pet.color }} />
                </div>

                {/* Mood label */}
                <p className="text-muted text-xs mt-2">{mood.emoji} {mood.label}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Health Metrics */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h4 className="font-mono text-xs text-muted uppercase tracking-wider mb-3">
          {t('sidebar.metrics')}
        </h4>
        <div className="flex flex-col gap-3">
          <MetricRow icon="🌡️" label={t('sidebar.temp')} value={`${metrics.temp}°C`} ratio={(metrics.temp - 23) / 3} color="#FF6B6B" />
          <MetricRow icon="💧" label={t('sidebar.humidity')} value={`${metrics.humidity}%`} ratio={(metrics.humidity - 50) / 15} color="#7CF5A2" />
          <MetricRow icon="⚡" label={t('sidebar.activity')} value={`${metrics.activity}%`} ratio={metrics.activity / 100} color="#F59E0B" />
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-surface rounded-2xl border border-white/5 p-5">
        <h4 className="font-mono text-xs text-muted uppercase tracking-wider mb-3">
          {t('sidebar.notifications')}
        </h4>
        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
          {feed.map((item) => (
            <div key={item.id} className="text-xs p-2 rounded-lg bg-bg border border-white/5">
              <p className="text-foreground">{item.text}</p>
              <p className="text-muted mt-0.5 font-mono">{item.time}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}

function MetricRow({ icon, label, value, ratio, color }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-muted text-xs">{icon} {label}</span>
        <span className="font-mono text-xs text-foreground">{value}</span>
      </div>
      <div className="w-full bg-bg rounded-full h-1.5 border border-white/5">
        <div className="h-1.5 rounded-full transition-all duration-1000"
          style={{ width: `${Math.min(100, Math.max(0, ratio * 100))}%`, background: color }} />
      </div>
    </div>
  )
}
