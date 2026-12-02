'use client'

import { useEffect, useRef } from 'react'

import { attachField, type FieldOptions } from './field-engine'

/**
 * Renders nothing visible; finds the <Pattern> rendered just before it and wires the pointer
 * response to that pattern's parent. Always used through <PatternField interactive>.
 */
export function PatternPointer({ radius, enhance, distort, ripple }: FieldOptions) {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const root = marker.current?.previousElementSibling
    if (!(root instanceof HTMLElement) || !root.hasAttribute('data-pattern')) return
    return attachField(root, { radius, enhance, distort, ripple })
  }, [radius, enhance, distort, ripple])
  return <span ref={marker} hidden data-pattern-ctl="" />
}
