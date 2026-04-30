import { useState } from 'react'
import { useProducts } from '../../hooks/useProducts'

const CATEGORY_ICONS = { food: '🍖', accessories: '🎀', grooming: '✂️', medicine: '💊' }
const PET_ICONS      = { dog: '🐶', cat: '🐱', both: '🐾', other: '🐰' }

const EMPTY_FORM = {
  name: '', price: '', originalPrice: '', category: 'food', pet: 'dog',
  description: '', badge: '', inStock: true, imageUrl: '',
}

export default function AdminProducts() {
  const { products, saveProducts } = useProducts()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId]     = useState(null)
  const [form, setForm]         = useState(EMPTY_FORM)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  function handleEdit(product) {
    setForm({
      name:          product.name,
      price:         product.price,
      originalPrice: product.originalPrice || '',
      category:      product.category,
      pet:           product.pet,
      description:   product.description || '',
      badge:         product.badge || '',
      inStock:       product.inStock,
      imageUrl:      product.image || '',
    })
    setEditId(product.id)
    setShowForm(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const image = form.imageUrl.trim()
      || `https://placehold.co/400x400/FFF0EC/FF7B5A?text=${encodeURIComponent(form.name)}`
    const updated = {
      ...form,
      price:         Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : null,
      rating:        editId !== null ? undefined : 5,
      reviews:       editId !== null ? undefined : 0,
      image,
    }
    delete updated.imageUrl
    if (editId !== null) {
      saveProducts(products.map((p) => (p.id === editId ? { ...p, ...updated } : p)))
    } else {
      saveProducts([...products, { id: `p-${Date.now()}`, rating: 5, reviews: 0, ...updated }])
    }
    setShowForm(false); setEditId(null); setForm(EMPTY_FORM)
  }

  function handleDelete(id) {
    if (confirm('Xóa sản phẩm này?')) saveProducts(products.filter((p) => p.id !== id))
  }

  function toggleVisible(id) {
    saveProducts(products.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p)))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-foreground">🛍️ Sản phẩm</h1>
        <button
          onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true) }}
          className="bg-accent text-bg text-sm font-semibold px-4 py-2 rounded-full hover:bg-accent/90 transition-colors"
        >
          + Thêm sản phẩm
        </button>
      </div>

      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-bg/50">
              {['', 'Sản phẩm', 'Danh mục', 'Giá', 'Trạng thái', 'Hành động'].map((h) => (
                <th key={h} className="text-left text-xs text-muted font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-border/50 hover:bg-bg/40 transition-colors">
                {/* Thumbnail */}
                <td className="px-4 py-3 w-14">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-10 h-10 rounded-lg object-cover border border-border"
                    onError={(e) => { e.target.src = `https://placehold.co/40x40/FFF0EC/FF7B5A?text=${p.name[0]}` }}
                  />
                </td>
                {/* Name + pet */}
                <td className="px-4 py-3">
                  <p className="text-foreground font-medium text-sm leading-snug">{p.name}</p>
                  <p className="text-muted text-xs mt-0.5">{PET_ICONS[p.pet]} {p.pet === 'both' ? 'Chó & Mèo' : p.pet === 'dog' ? 'Chó' : p.pet === 'cat' ? 'Mèo' : 'Thú khác'}</p>
                </td>
                {/* Category */}
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-xs text-muted bg-bg px-2 py-1 rounded-full border border-border">
                    {CATEGORY_ICONS[p.category] ?? '📦'} {p.category}
                  </span>
                </td>
                {/* Price */}
                <td className="px-4 py-3">
                  <p className="text-accent font-mono font-semibold text-sm">{p.price.toLocaleString('vi-VN')}₫</p>
                  {p.originalPrice && (
                    <p className="text-muted text-xs line-through">{p.originalPrice.toLocaleString('vi-VN')}₫</p>
                  )}
                </td>
                {/* Status */}
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleVisible(p.id)}
                    className={`text-xs px-2.5 py-1 rounded-full transition-colors font-medium ${
                      p.inStock
                        ? 'bg-green-500/10 text-green-600 hover:bg-green-500/20'
                        : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                    }`}
                  >
                    {p.inStock ? '✅ Hiển thị' : '🚫 Ẩn'}
                  </button>
                </td>
                {/* Actions */}
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(p)}
                      className="text-xs bg-blue-500/10 text-blue-500 px-2.5 py-1 rounded-full hover:bg-blue-500/20 transition-colors"
                    >
                      ✏️ Sửa
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-xs bg-red-500/10 text-red-500 px-2.5 py-1 rounded-full hover:bg-red-500/20 transition-colors"
                    >
                      🗑️ Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4" onClick={() => setShowForm(false)}>
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-foreground">{editId ? '✏️ Sửa sản phẩm' : '➕ Thêm sản phẩm'}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-muted hover:text-foreground">✕</button>
            </div>

            {/* Image preview */}
            {form.imageUrl && (
              <div className="mb-4 flex justify-center">
                <img
                  src={form.imageUrl}
                  alt="preview"
                  className="w-24 h-24 rounded-xl object-cover border border-border"
                  onError={(e) => { e.target.style.display = 'none' }}
                />
              </div>
            )}

            <div className="space-y-4">
              {/* Image URL */}
              <div>
                <label className="block text-xs text-muted mb-1">URL hình ảnh (để trống sẽ tự tạo)</label>
                <input
                  type="url" name="imageUrl" value={form.imageUrl} onChange={handleChange}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
                />
              </div>

              {[
                { name: 'name',          label: 'Tên sản phẩm *',            type: 'text',   required: true },
                { name: 'price',         label: 'Giá bán (₫) *',             type: 'number', required: true },
                { name: 'originalPrice', label: 'Giá gốc (₫, bỏ trống nếu không)',  type: 'number', required: false },
                { name: 'badge',         label: 'Badge (Bán chạy / Mới / Giảm giá)', type: 'text',   required: false },
                { name: 'description',   label: 'Mô tả sản phẩm',            type: 'text',   required: false },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-xs text-muted mb-1">{f.label}</label>
                  <input
                    type={f.type} name={f.name} value={form[f.name]}
                    onChange={handleChange} required={f.required}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
                  />
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted mb-1">Danh mục *</label>
                  <select name="category" value={form.category} onChange={handleChange} required
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent">
                    <option value="food">🍖 Thức ăn</option>
                    <option value="accessories">🎀 Phụ kiện</option>
                    <option value="grooming">✂️ Grooming</option>
                    <option value="medicine">💊 Thuốc</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">Loài thú cưng</label>
                  <select name="pet" value={form.pet} onChange={handleChange}
                    className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent">
                    <option value="dog">🐶 Chó</option>
                    <option value="cat">🐱 Mèo</option>
                    <option value="both">🐾 Cả hai</option>
                    <option value="other">🐰 Thú khác</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleChange} className="accent-accent w-4 h-4" />
                Hiển thị trong shop
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <button type="submit" className="flex-1 bg-accent text-bg font-semibold py-2.5 rounded-full hover:bg-accent/90 transition-colors text-sm">
                {editId ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="flex-1 border border-border text-muted py-2.5 rounded-full text-sm hover:text-foreground transition-colors">
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
