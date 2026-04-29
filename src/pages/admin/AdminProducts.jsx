import { useState } from 'react'
import { useProducts } from '../../hooks/useProducts'

const EMPTY_FORM = { name: '', price: '', originalPrice: '', category: '', pet: 'dog', description: '', badge: '', inStock: true }

export default function AdminProducts() {
  const { products, saveProducts } = useProducts()
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  function handleEdit(product) {
    setForm({
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice || '',
      category: product.category,
      pet: product.pet,
      description: product.description || '',
      badge: product.badge || '',
      inStock: product.inStock,
    })
    setEditId(product.id)
    setShowForm(true)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const updated = {
      ...form,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      rating: 5,
      reviews: 0,
      image: 'https://placehold.co/300x300/1a1a2e/7CF5A2?text=' + encodeURIComponent(form.name),
    }
    if (editId !== null) {
      saveProducts(products.map((p) => (p.id === editId ? { ...p, ...updated } : p)))
    } else {
      saveProducts([...products, { id: Date.now(), ...updated }])
    }
    setShowForm(false)
    setEditId(null)
    setForm(EMPTY_FORM)
  }

  function handleDelete(id) {
    if (confirm('Xóa sản phẩm này?')) {
      saveProducts(products.filter((p) => p.id !== id))
    }
  }

  function toggleVisible(id) {
    saveProducts(products.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p)))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold text-foreground">Sản phẩm</h1>
        <button
          onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true) }}
          className="bg-accent text-bg text-sm font-semibold px-4 py-2 rounded-full hover:bg-accent/90 transition-colors"
        >
          + Thêm sản phẩm
        </button>
      </div>

      <div className="bg-surface border border-surface rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-surface">
              {['Tên', 'Danh mục', 'Giá', 'Trạng thái', 'Hành động'].map((h) => (
                <th key={h} className="text-left text-xs text-muted font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-b border-surface/50">
                <td className="px-4 py-3 text-foreground font-medium">{p.name}</td>
                <td className="px-4 py-3 text-muted">{p.category}</td>
                <td className="px-4 py-3 text-accent">{p.price.toLocaleString('vi-VN')}₫</td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => toggleVisible(p.id)}
                    className={`text-xs px-2 py-1 rounded-full transition-colors ${p.inStock ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}
                  >
                    {p.inStock ? 'Hiển thị' : 'Ẩn'}
                  </button>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(p)} className="text-xs text-blue-400 hover:underline">Sửa</button>
                    <button onClick={() => handleDelete(p.id)} className="text-xs text-red-400 hover:underline">Xóa</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowForm(false)}>
          <form
            onSubmit={handleSubmit}
            className="bg-surface border border-surface rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold text-foreground mb-5">{editId ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h2>

            <div className="space-y-4">
              {[
                { name: 'name', label: 'Tên sản phẩm', type: 'text' },
                { name: 'price', label: 'Giá (₫)', type: 'number' },
                { name: 'originalPrice', label: 'Giá gốc (₫, để trống nếu không)', type: 'number' },
                { name: 'category', label: 'Danh mục', type: 'text' },
                { name: 'badge', label: 'Badge (VD: Bán chạy)', type: 'text' },
                { name: 'description', label: 'Mô tả', type: 'text' },
              ].map((f) => (
                <div key={f.name}>
                  <label className="block text-xs text-muted mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    name={f.name}
                    value={form[f.name]}
                    onChange={handleChange}
                    required={['name', 'price', 'category'].includes(f.name)}
                    className="w-full bg-bg border border-surface rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
                  />
                </div>
              ))}

              <div>
                <label className="block text-xs text-muted mb-1">Loài thú cưng</label>
                <select name="pet" value={form.pet} onChange={handleChange}
                  className="w-full bg-bg border border-surface rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent">
                  <option value="dog">Chó</option>
                  <option value="cat">Mèo</option>
                  <option value="both">Cả hai</option>
                </select>
              </div>

              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" name="inStock" checked={form.inStock} onChange={handleChange} className="accent-accent" />
                Hiển thị trong shop
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <button type="submit" className="flex-1 bg-accent text-bg font-semibold py-2 rounded-full hover:bg-accent/90 transition-colors text-sm">
                {editId ? 'Lưu thay đổi' : 'Thêm sản phẩm'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="flex-1 border border-surface text-muted py-2 rounded-full text-sm hover:text-foreground transition-colors">
                Hủy
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
