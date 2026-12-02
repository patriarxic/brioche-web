import { useId } from 'react'
import { LOGO_PATHS, LOGO_VIEWBOX } from './logo-paths'

type Props = {
  /** `gold` = brand gradient (on green); `solid` = currentColor (e.g. forest green on cream). */
  variant?: 'gold' | 'solid'
  /** Accessible name. Omit (or pass '') when the logo is decorative / labelled elsewhere. */
  title?: string
  className?: string
}

/** The full Brioche logo: rolling pin, BRIOCHE, • HOMEMADE • and • COFFEE&MORE •. */
export function Logo({ variant = 'gold', title, className }: Props) {
  const id = useId()
  const gradientId = `${id}-gold`
  const fill = variant === 'gold' ? `url(#${gradientId})` : 'currentColor'
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      {variant === 'gold' && (
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" y1="171" x2="1027" y2="171">
            <stop offset="0" stopColor="#a87619" />
            <stop offset="0.55" stopColor="#dcaa4e" />
            <stop offset="1" stopColor="#fcc969" />
          </linearGradient>
        </defs>
      )}
      <g fill={fill}>
        {LOGO_PATHS.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  )
}

/** Just the rolling pin (handles + barrel arcs) — the brand's small mark, as on the shop sign. */
export function RollingPin({ variant = 'gold', className }: Omit<Props, 'title'>) {
  const id = useId()
  const gradientId = `${id}-gold`
  const fill = variant === 'gold' ? `url(#${gradientId})` : 'currentColor'
  return (
    <svg viewBox="0 60 1027 222" className={className} aria-hidden focusable="false">
      {variant === 'gold' && (
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" y1="171" x2="1027" y2="171">
            <stop offset="0" stopColor="#a87619" />
            <stop offset="1" stopColor="#fcc969" />
          </linearGradient>
        </defs>
      )}
      <g fill={fill}>
        {LOGO_PATHS.slice(0, 4).map((d, i) => (
          <path key={i} d={d} />
        ))}
      </g>
    </svg>
  )
}
