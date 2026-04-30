import { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import products from '../data/products.json'
import ProductCard from '../components/shop/ProductCard'
import ProductFilter from '../components/shop/ProductFilter'
import SectionTitle from '../components/ui/SectionTitle'

export default function Shop() {
  const { t } = useTranslation()
  const [filters, setFilters] = useState({ category: '', pet: '', sort: 'newest' })

  const filtered = useMemo(() => {
    let list = [...products]
    if (filters.category) list = list.filter((p) => p.category === filters.category)
    if (filters.pet) list = list.filter((p) => p.pet === filters.pet || p.pet === 'both')
    if (filters.sort === 'price-asc') list.sort((a, b) => a.price - b.price)
    else if (filters.sort === 'price-desc') list.sort((a, b) => b.price - a.price)
    else if (filters.sort === 'popular') list.sort((a, b) => b.reviews - a.reviews)
    return list
  }, [filters])

  return (
    <div className="max-w-7xl mx-auto px-6 py-16">
      <SectionTitle label={t('shop.label')} title={t('shop.title')} subtitle={t('shop.productCount', { count: filtered.length })} />
      <div className="flex flex-col md:flex-row gap-8">
        <ProductFilter filters={filters} onChange={setFilters} />
        {filtered.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-muted py-20">
            {t('shop.noProducts')}
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
