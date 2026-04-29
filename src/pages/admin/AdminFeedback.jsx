import { useState } from 'react'
import { MOCK_FEEDBACKS } from '../../data/mockFeedbacks'

export default function AdminFeedback() {
  const [feedbacks, setFeedbacks] = useState(MOCK_FEEDBACKS)
  const [filterRating, setFilterRating] = useState(0)
  const [filterUnread, setFilterUnread] = useState(false)

  const filtered = feedbacks.filter(
    (f) =>
      (filterRating === 0 || f.rating === filterRating) &&
      (!filterUnread || !f.read)
  )

  function markRead(id) {
    setFeedbacks(feedbacks.map((f) => (f.id === id ? { ...f, read: true } : f)))
  }

  function deleteFeedback(id) {
    setFeedbacks(feedbacks.filter((f) => f.id !== id))
  }

  return (
    <div>
      <h1 className="text-2xl font-heading font-bold text-foreground mb-6">Feedback</h1>

      <div className="flex gap-3 mb-5 flex-wrap">
        {[0, 5, 4, 3, 2, 1].map((r) => (
          <button key={r} onClick={() => setFilterRating(r)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterRating === r ? 'bg-accent text-bg border-accent' : 'border-surface text-muted'}`}>
            {r === 0 ? 'Tất cả' : '★'.repeat(r)}
          </button>
        ))}
        <button
          onClick={() => setFilterUnread(!filterUnread)}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${filterUnread ? 'bg-accent text-bg border-accent' : 'border-surface text-muted'}`}
        >
          Chưa đọc ({feedbacks.filter((f) => !f.read).length})
        </button>
      </div>

      <div className="space-y-3">
        {filtered.map((f) => (
          <div key={f.id} className={`bg-surface border rounded-xl p-5 ${!f.read ? 'border-accent/30' : 'border-surface'}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center">
                  {f.avatar}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{f.userName}</p>
                  <p className="text-xs text-muted">{f.date}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-yellow-400 text-sm">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                {!f.read && <span className="text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full">Chưa đọc</span>}
              </div>
            </div>

            <p className="text-sm text-foreground mt-3 mb-3">{f.content}</p>

            <div className="flex gap-2">
              {!f.read && (
                <button onClick={() => markRead(f.id)} className="text-xs text-accent hover:underline">Đánh dấu đã đọc</button>
              )}
              <button onClick={() => deleteFeedback(f.id)} className="text-xs text-red-400 hover:underline">Xóa</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-muted text-sm py-8">Không có feedback nào</p>
        )}
      </div>
    </div>
  )
}
