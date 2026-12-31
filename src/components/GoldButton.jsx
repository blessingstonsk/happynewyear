const LOOK = {
  solid:
    'bg-gradient-to-b from-[#fbe9bf] to-[#d2a354] text-ink shadow-[0_0_44px_rgb(217_176_106/0.35)] hover:shadow-[0_0_70px_rgb(236_214_166/0.6)]',
  glass: 'glass text-warm hover:border-champagne/60',
}

/** A button, or a link that looks like one when given an `href`. */
export default function GoldButton({ look = 'solid', className = '', children, ...props }) {
  const Tag = props.href ? 'a' : 'button'
  return (
    <Tag
      type={props.href ? undefined : 'button'}
      className={`group relative inline-flex min-h-12 items-center justify-center gap-3 overflow-hidden rounded-full px-7 py-3 text-[0.95rem] font-medium transition duration-500 ease-soft hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] ${LOOK[look]} ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/40 blur-md transition-transform duration-1000 ease-soft group-hover:translate-x-[600%]"
      />
      <span className="relative inline-flex items-center gap-3">{children}</span>
    </Tag>
  )
}
