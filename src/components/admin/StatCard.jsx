export default function StatCard({ label, value, sub, icon, color = 'text-accent', bg = 'bg-accent/10' }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex items-start gap-4">
      {icon && (
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 ${bg}`}>
          {icon}
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs text-muted mb-1 truncate">{label}</p>
        <p className={`text-2xl font-bold font-heading leading-tight ${color}`}>{value}</p>
        {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
      </div>
    </div>
  )
}
