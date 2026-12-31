import { m } from 'framer-motion'

/** Fades content up into place the first time it scrolls into view. */
export default function Reveal({ as = 'div', delay = 0, y = 28, children, ...props }) {
  const Tag = m[as]
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      {...props}
    >
      {children}
    </Tag>
  )
}
