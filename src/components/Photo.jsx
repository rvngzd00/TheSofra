import { photos } from '../data/visuals'
import { useEffect, useRef } from 'react'

export function useDepth() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (hover:hover)')
    function move(e) {
      if (!motion.matches) return
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--dx', ((e.clientX - rect.left) / rect.width - 0.5) * 12 + 'px')
      el.style.setProperty('--dy', ((e.clientY - rect.top) / rect.height - 0.5) * 12 + 'px')
    }
    function reset() {
      el.style.removeProperty('--dx')
      el.style.removeProperty('--dy')
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', reset)
    motion.addEventListener('change', reset)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', reset)
      motion.removeEventListener('change', reset)
    }
  }, [])
  return ref
}
export function Photo({
  name,
  t,
  priority = false,
  sizes = '(max-width:760px) 100vw, 50vw',
  caption = true,
}) {
  const ref = useDepth()
  const [width, height, ...other] = photos[name]
  const file = (w) => '/assets/food/' + name + '-' + w + '.webp'
  return (
    <figure className={'photo ' + name} ref={ref}>
      <img
        fetchPriority={priority ? 'auto' : 'low'}
        key={name}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        src={file(width)}
        srcSet={[...other, width].map((w) => file(w) + ' ' + w + 'w').join(', ')}
        sizes={sizes}
        alt={t[name + 'Alt']}
      />
      {caption && <figcaption>{t.illustration}</figcaption>}
    </figure>
  )
}
