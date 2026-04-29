export default function PieChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  let cumulative = 0
  const slices = data.map((d) => {
    const start = (cumulative / total) * 360
    cumulative += d.value
    const end = (cumulative / total) * 360
    return { ...d, start, end, pct: Math.round((d.value / total) * 100) }
  })

  function describeArc(cx, cy, r, startAngle, endAngle) {
    const toRad = (a) => ((a - 90) * Math.PI) / 180
    const x1 = cx + r * Math.cos(toRad(startAngle))
    const y1 = cy + r * Math.sin(toRad(startAngle))
    const x2 = cx + r * Math.cos(toRad(endAngle))
    const y2 = cy + r * Math.sin(toRad(endAngle))
    const large = endAngle - startAngle > 180 ? 1 : 0
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`
  }

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 120 120" className="w-32 h-32 shrink-0">
        {slices.map((s, i) => (
          <path key={i} d={describeArc(60, 60, 55, s.start, s.end)} fill={s.color} />
        ))}
      </svg>
      <div className="flex flex-col gap-2">
        {slices.map((s, i) => (
          <div key={i} className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-muted">{s.label}</span>
            <span className="text-foreground font-medium ml-auto pl-4">{s.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
