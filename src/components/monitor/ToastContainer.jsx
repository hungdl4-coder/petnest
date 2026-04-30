// src/components/monitor/ToastContainer.jsx
import { useEffect } from 'react'

export default function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  )
}

function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 4000)
    return () => clearTimeout(t)
  }, [toast.id, onDismiss])

  return (
    <div
      className="pointer-events-auto bg-surface border border-accent/30 rounded-xl px-4 py-3 shadow-[0_0_20px_rgba(124,245,162,0.15)] max-w-xs"
      style={{ animation: 'slideIn 0.3s ease-out forwards' }}
    >
      <p className="text-sm text-foreground">{toast.text}</p>
    </div>
  )
}
