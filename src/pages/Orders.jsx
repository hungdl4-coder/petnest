import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import SectionTitle from '../components/ui/SectionTitle'
import Badge from '../components/ui/Badge'

function formatPrice(p) { return p.toLocaleString('vi-VN') + 'đ' }

function statusBadge(s) {
  if (s === 'pending') return 'accent'
  if (s === 'confirmed') return 'accent'
  if (s === 'shipping') return 'accent'
  if (s === 'delivered') return 'muted'
  if (s === 'cancelled') return 'danger'
  return 'muted'
}

export default function Orders() {
  const { t } = useTranslation()
  const [tab, setTab] = useState('orders')

  const rawOrders = JSON.parse(localStorage.getItem('petnest-orders') || '[]')
  const rawBookings = JSON.parse(localStorage.getItem('petnest-bookings') || '[]')

  const orders = [...rawOrders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  const bookings = [...rawBookings].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <SectionTitle label={t('orders.label')} title={t('orders.title')} />

      <div className="flex gap-2 mb-8 mt-8">
        <button
          onClick={() => setTab('orders')}
          className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${tab === 'orders' ? 'bg-accent text-bg' : 'bg-surface text-muted hover:text-foreground border border-border'}`}
        >
          {t('orders.tabOrders')} {orders.length > 0 && <span className="ml-1 font-mono">({orders.length})</span>}
        </button>
        <button
          onClick={() => setTab('bookings')}
          className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${tab === 'bookings' ? 'bg-accent text-bg' : 'bg-surface text-muted hover:text-foreground border border-border'}`}
        >
          {t('orders.tabBookings')} {bookings.length > 0 && <span className="ml-1 font-mono">({bookings.length})</span>}
        </button>
      </div>

      {tab === 'orders' && (
        <div className="flex flex-col gap-4">
          {orders.length === 0 ? (
            <div className="text-center py-20 text-muted">
              <div className="text-5xl mb-4">🛒</div>
              <p>{t('orders.noOrders')}</p>
              <Link to="/shop" className="text-accent hover:underline text-sm mt-2 block">{t('orders.goShop')}</Link>
            </div>
          ) : orders.map((order) => (
            <div key={order.id} className="bg-surface rounded-2xl border border-border p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-mono text-xs text-muted uppercase tracking-wider mb-1">{order.id}</div>
                  <div className="text-sm text-muted">{order.date}</div>
                </div>
                <Badge variant={statusBadge(order.status)}>{t(`orders.status.${order.status}`, { defaultValue: order.status })}</Badge>
              </div>

              <div className="flex flex-col gap-2 mb-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-foreground">{item.name} <span className="text-muted">×{item.qty}</span></span>
                    <span className="text-muted font-mono">{formatPrice(item.price * item.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 flex items-end justify-between">
                <div className="text-sm text-muted space-y-1">
                  {order.customerName && <div>{t('orders.customer')}: <span className="text-foreground">{order.customerName}</span></div>}
                  {order.guestPhone && <div>{t('orders.phone')}: <span className="text-foreground">{order.guestPhone}</span></div>}
                  {order.guestAddress && <div>{t('orders.address')}: <span className="text-foreground">{order.guestAddress}</span></div>}
                </div>
                <div className="text-right">
                  {order.discount > 0 && <div className="text-xs text-yellow-300 mb-1">-{formatPrice(order.discount)}</div>}
                  <div className="font-heading text-lg font-bold text-accent">{formatPrice(order.total)}</div>
                  <div className="text-xs text-muted">COD</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="flex flex-col gap-4">
          {bookings.length === 0 ? (
            <div className="text-center py-20 text-muted">
              <div className="text-5xl mb-4">📅</div>
              <p>{t('orders.noBookings')}</p>
              <Link to="/booking" className="text-accent hover:underline text-sm mt-2 block">{t('orders.goBook')}</Link>
            </div>
          ) : bookings.map((b) => (
            <div key={b.id} className="bg-surface rounded-2xl border border-border p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="font-mono text-xs text-muted uppercase tracking-wider mb-1">#{b.id}</div>
                  <div className="font-heading text-lg font-semibold text-foreground">{b.serviceName}</div>
                </div>
                <Badge variant={b.status === 'pending' ? 'accent' : 'muted'}>{t(`orders.status.${b.status}`, { defaultValue: b.status })}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <div className="text-muted text-xs uppercase font-mono mb-0.5">{t('orders.pet')}</div>
                  <div className="text-foreground">{b.petName} ({b.petSpecies})</div>
                </div>
                <div>
                  <div className="text-muted text-xs uppercase font-mono mb-0.5">{t('orders.datetime')}</div>
                  <div className="text-foreground">{b.date} · {b.time}</div>
                </div>
                <div>
                  <div className="text-muted text-xs uppercase font-mono mb-0.5">{t('orders.customer')}</div>
                  <div className="text-foreground">{b.userName}{b.guestPhone ? ` · ${b.guestPhone}` : ''}</div>
                </div>
                {b.notes && (
                  <div>
                    <div className="text-muted text-xs uppercase font-mono mb-0.5">{t('booking.notes')}</div>
                    <div className="text-foreground">{b.notes}</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
