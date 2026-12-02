import type { SVGProps } from 'react'
import type { MenuSection } from '@/lib/types'

type IconProps = SVGProps<SVGSVGElement>

function Svg({ children, viewBox = '0 0 24 24', strokeWidth = 1.75, ...rest }: IconProps) {
  return (
    <svg
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const ArrowRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </Svg>
)

export const ArrowUpRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="M7 17 17 7M9 7h8v8" />
  </Svg>
)

export const SearchIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m15.5 15.5 5 5" />
  </Svg>
)

export const CloseIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Svg>
)

export const MenuIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M4 8h16M4 16h16" />
  </Svg>
)

export const ChevronRight = (p: IconProps) => (
  <Svg {...p}>
    <path d="m9 6 6 6-6 6" />
  </Svg>
)

export const PlusIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 6v12M6 12h12" />
  </Svg>
)

export const PinIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </Svg>
)

export const PhoneIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z" />
  </Svg>
)

export const MailIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3" y="5" width="18" height="14" rx="2.5" />
    <path d="m4 7 8 6 8-6" />
  </Svg>
)

export const ClockIcon = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Svg>
)

export const InstagramIcon = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
  </Svg>
)

export const FacebookIcon = (p: IconProps) => (
  <Svg {...p}>
    <path d="M14.5 8.5H16V5h-2a4 4 0 0 0-4 4v2.5H8V15h2v6h3.5v-6H16l.5-3.5h-3V9.5a1 1 0 0 1 1-1Z" />
  </Svg>
)

/* ---- Section illustrations: line drawings in the spirit of the printed menu's gold icons ---- */

const CupIcon = (p: IconProps) => (
  <Svg viewBox="0 0 48 48" strokeWidth={2} {...p}>
    <path d="M17 5.5c-1.6 1.8 1.6 3.4 0 5.6M23.5 4c-1.6 1.8 1.6 3.4 0 5.6M30 5.5c-1.6 1.8 1.6 3.4 0 5.6" />
    <path d="M9 17h28v7.5C37 32 31 38 23 38s-14-6-14-13.5Z" />
    <path d="M37 20h2.5a4.5 4.5 0 0 1 0 9H36" />
    <path d="M5 42.5h36" />
  </Svg>
)

const KoulouriIcon = (p: IconProps) => (
  <Svg viewBox="0 0 48 48" strokeWidth={2} {...p}>
    <ellipse cx="24" cy="25" rx="18.5" ry="16" />
    <ellipse cx="24" cy="25" rx="7" ry="5.5" />
    <path d="M14 15.5l1.6.6M21 11.5l1.5-.8M29 12l1.6.5M35.5 18l.8 1.4M37 28.5l-.9 1.3M31.5 36l-1.5.6M23 38.4l-1.6-.3M14.5 35l-1-1.2M10 26.5l.2-1.6M11.5 19.5l1.2-1M17.5 25.5l-.6-1.5M30.6 23.5l.6 1.5M24 32.5h1.5" />
  </Svg>
)

const CakeIcon = (p: IconProps) => (
  <Svg viewBox="0 0 48 48" strokeWidth={2} {...p}>
    <path d="M6 41V26.5L39 15.5 42 19v22Z" />
    <path d="M6 26.5h36M6 33.5h36" />
    <path d="M6 26.5c3 2.6 6 2.6 9 0s6-2.6 9 0 6 2.6 9 0 6-2.6 9 0" />
    <circle cx="35.5" cy="9.5" r="3.5" />
    <path d="M36.5 6c.4-1.9 1.6-3 3.5-3.5" />
  </Svg>
)

const BottleIcon = (p: IconProps) => (
  <Svg viewBox="0 0 48 48" strokeWidth={2} {...p}>
    <path d="M19 4.5h10M20 4.5v6.5l-4.5 6.5v23.5a2.5 2.5 0 0 0 2.5 2.5h12a2.5 2.5 0 0 0 2.5-2.5V17.5L28 11V4.5" />
    <path d="M15.5 23h17M15.5 35h17" />
    <path d="M20.5 29h7" />
  </Svg>
)

export const SECTION_ICONS: Record<MenuSection, (p: IconProps) => React.JSX.Element> = {
  drinks: CupIcon,
  savory: KoulouriIcon,
  sweet: CakeIcon,
  fridge: BottleIcon,
}
