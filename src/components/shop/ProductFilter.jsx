export default function ProductFilter({ filters, onChange }) {
  const categories = [
    { value: '', label: 'Tất cả' },
    { value: 'food', label: 'Thức ăn' },
    { value: 'accessories', label: 'Phụ kiện' },
    { value: 'grooming', label: 'Grooming' },
    { value: 'medicine', label: 'Thuốc' },
  ]
  const pets = [
    { value: '', label: 'Tất cả loài' },
    { value: 'dog', label: '🐶 Chó' },
    { value: 'cat', label: '🐱 Mèo' },
    { value: 'other', label: '🐾 Khác' },
  ]
  const sorts = [
    { value: 'newest', label: 'Mới nhất' },
    { value: 'popular', label: 'Bán chạy' },
    { value: 'price-asc', label: 'Giá thấp → cao' },
    { value: 'price-desc', label: 'Giá cao → thấp' },
  ]

  return (
    <aside className="w-full md:w-56 flex-shrink-0">
      <div className="bg-surface rounded-2xl p-5 border border-white/5 sticky top-20">
        <h3 className="font-heading font-semibold text-foreground mb-4">Bộ lọc</h3>

        <div className="mb-5">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">Danh mục</p>
          {categories.map((c) => (
            <label key={c.value} className="flex items-center gap-2 py-1 cursor-pointer">
              <input
                type="radio" name="category" value={c.value}
                checked={filters.category === c.value}
                onChange={() => onChange({ ...filters, category: c.value })}
                className="accent-[#7CF5A2]"
              />
              <span className="text-sm text-muted hover:text-foreground">{c.label}</span>
            </label>
          ))}
        </div>

        <div className="mb-5">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">Loài</p>
          {pets.map((p) => (
            <label key={p.value} className="flex items-center gap-2 py-1 cursor-pointer">
              <input
                type="radio" name="pet" value={p.value}
                checked={filters.pet === p.value}
                onChange={() => onChange({ ...filters, pet: p.value })}
                className="accent-[#7CF5A2]"
              />
              <span className="text-sm text-muted hover:text-foreground">{p.label}</span>
            </label>
          ))}
        </div>

        <div>
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">Sắp xếp</p>
          <select
            value={filters.sort}
            onChange={(e) => onChange({ ...filters, sort: e.target.value })}
            className="w-full bg-bg border border-white/10 text-foreground text-sm rounded-lg px-3 py-2"
          >
            {sorts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
    </aside>
  )
}
