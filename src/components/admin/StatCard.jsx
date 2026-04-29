export default function StatCard({ label, value, sub, color = 'text-accent' }) {
  return (
    <div className="bg-surface border border-surface rounded-xl p-5">
      <p className="text-xs text-muted mb-1">{label}</p>
      <p className={`text-2xl font-bold font-heading ${color}`}>{value}</p>
      {sub && <p className="text-xs text-muted mt-1">{sub}</p>}
    </div>
  )
}
