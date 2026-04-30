import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import products from '../../data/products.json'
import ProductCard from '../shop/ProductCard'
import SectionTitle from '../ui/SectionTitle'
import Button from '../ui/Button'

export default function ShopHighlights() {
  const { t } = useTranslation()
  const featured = products.slice(0, 4)

  return (
    <section className="max-w-7xl mx-auto px-6 py-24">
      <div className="flex items-end justify-between mb-12">
        <SectionTitle label={t('shopHighlights.label')} title={t('shopHighlights.title')} />
        <Link to="/shop"><Button variant="outline">{t('shopHighlights.viewAll')}</Button></Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {featured.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  )
}
