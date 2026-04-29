export default function BarChart({ data, valueKey = 'value', labelKey = 'label', color = '#7CF5A2' }) {
  const max = Math.max(...data.map((d) => d[valueKey]), 1)
  return (
    <div className="flex items-end gap-2 h-40">
      {data.map((item, i) => {
        const height = Math.round((item[valueKey] / max) * 100)
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full rounded-t-sm transition-all duration-500"
              style={{ height: `${height}%`, backgroundColor: color, minHeight: 4 }}
              title={`${item[labelKey]}: ${item[valueKey].toLocaleString()}`}
            />
            <span className="text-xs text-muted truncate w-full text-center">{item[labelKey]}</span>
          </div>
        )
      })}
    </div>
  )
}
