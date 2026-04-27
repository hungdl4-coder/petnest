export default function Button({ children, variant = 'primary', size = 'md', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center font-body font-medium rounded-full transition-all duration-200 cursor-pointer'
  const variants = {
    primary: 'bg-accent text-bg hover:scale-105 hover:shadow-[0_0_20px_rgba(124,245,162,0.3)]',
    outline: 'border border-accent text-accent hover:bg-accent hover:text-bg',
    ghost: 'text-foreground hover:text-accent',
    danger: 'bg-danger text-white hover:opacity-90',
  }
  const sizes = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-6 py-2.5 text-base',
    lg: 'px-8 py-3.5 text-lg',
  }
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  )
}
