import { Pattern, type PatternProps } from './Pattern'
import { PatternPointer } from './PatternPointer'

export type PatternFieldProps = PatternProps & {
  /** Turn on the pointer response (hover on desktop, a ripple on touch). Off = a plain <Pattern>. */
  interactive?: boolean
  /** Radius of the response in CSS px (or set --pt-radius on the element). Default 220. */
  radius?: number
  /** 0..n: strength of the tone change under the pointer. 0 disables it. Default 1. */
  enhance?: number
  /** 0..n: strength of the nudge / tilt / lift. 0 disables it. Default 1. */
  distort?: number
  /** Ripple on touch screens. Default true. */
  ripple?: boolean
}

/**
 * A <Pattern> that can respond to the pointer. Tune the feel per surface with the props above or
 * with CSS variables on `className`: --pt-radius (px), --pt-push (px), --pt-tilt (deg), --pt-lift
 * (scale added), and --pt-fill / --pt-hi for colour.
 *
 * Server component: the markup is plain; only the invisible <PatternPointer> is a client component.
 * The pointer listener goes on this element's parent, so that must be the positioned surface.
 */
export function PatternField({
  interactive = false,
  radius = 220,
  enhance = 1,
  distort = 1,
  ripple = true,
  ...pattern
}: PatternFieldProps) {
  return (
    <>
      <Pattern {...pattern} />
      {interactive ? <PatternPointer radius={radius} enhance={enhance} distort={distort} ripple={ripple} /> : null}
    </>
  )
}
