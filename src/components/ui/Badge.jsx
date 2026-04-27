export default function Badge({ children, variant = 'accent' }) {
  const variants = {
    accent: 'bg-accent/20 text-accent border-accent/30',
    danger: 'bg-danger/20 text-danger border-danger/30',
    muted: 'bg-muted/20 text-muted border-muted/30',
  }
  return (
    <span className={`font-mono text-xs px-2 py-0.5 rounded-full border ${variants[variant]}`}>
      {children}
    </span>
  )
}
