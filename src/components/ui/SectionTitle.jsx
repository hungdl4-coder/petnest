export default function SectionTitle({ label, title, subtitle, center = false }) {
  return (
    <div className={`mb-12 ${center ? 'text-center' : ''}`}>
      {label && (
        <span className="font-mono text-accent text-sm tracking-widest uppercase mb-3 block">
          {label}
        </span>
      )}
      <h2 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
        {title}
      </h2>
      {subtitle && (
        <p className={`text-muted text-lg max-w-xl ${center ? 'mx-auto' : ''}`}>
          {subtitle}
        </p>
      )}
    </div>
  )
}
