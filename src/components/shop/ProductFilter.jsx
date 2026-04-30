import { useTranslation } from 'react-i18next'

export default function ProductFilter({ filters, onChange }) {
  const { t } = useTranslation()

  const categories = [
    { value: '', label: t('shop.filter.all') },
    { value: 'food', label: t('shop.filter.food') },
    { value: 'accessories', label: t('shop.filter.accessories') },
    { value: 'grooming', label: t('shop.filter.grooming') },
    { value: 'medicine', label: t('shop.filter.medicine') },
  ]
  const pets = [
    { value: '', label: t('shop.filter.allSpecies') },
    { value: 'dog', label: t('shop.filter.dog') },
    { value: 'cat', label: t('shop.filter.cat') },
    { value: 'other', label: t('shop.filter.other') },
  ]
  const sorts = [
    { value: 'newest', label: t('shop.filter.newest') },
    { value: 'popular', label: t('shop.filter.popular') },
    { value: 'price-asc', label: t('shop.filter.priceAsc') },
    { value: 'price-desc', label: t('shop.filter.priceDesc') },
  ]

  return (
    <aside className="w-full md:w-56 flex-shrink-0">
      <div className="bg-surface rounded-2xl p-5 border border-border sticky top-20">
        <h3 className="font-heading font-semibold text-foreground mb-4">{t('shop.filter.title')}</h3>

        <div className="mb-5">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">{t('shop.filter.category')}</p>
          {categories.map((c) => (
            <label key={c.value} className="flex items-center gap-2 py-1 cursor-pointer">
              <input type="radio" name="category" value={c.value}
                checked={filters.category === c.value}
                onChange={() => onChange({ ...filters, category: c.value })}
                className="accent-accent"
              />
              <span className="text-sm text-muted hover:text-foreground">{c.label}</span>
            </label>
          ))}
        </div>

        <div className="mb-5">
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">{t('shop.filter.species')}</p>
          {pets.map((p) => (
            <label key={p.value} className="flex items-center gap-2 py-1 cursor-pointer">
              <input type="radio" name="pet" value={p.value}
                checked={filters.pet === p.value}
                onChange={() => onChange({ ...filters, pet: p.value })}
                className="accent-accent"
              />
              <span className="text-sm text-muted hover:text-foreground">{p.label}</span>
            </label>
          ))}
        </div>

        <div>
          <p className="font-mono text-xs text-muted uppercase tracking-wider mb-2">{t('shop.filter.sort')}</p>
          <select value={filters.sort} onChange={(e) => onChange({ ...filters, sort: e.target.value })}
            className="w-full bg-bg border border-border text-foreground text-sm rounded-lg px-3 py-2">
            {sorts.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
      </div>
    </aside>
  )
}
