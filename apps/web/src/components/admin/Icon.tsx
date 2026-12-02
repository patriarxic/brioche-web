import React from 'react'

/** Small gold logo on brand green, used in the admin nav. */
export default function Icon() {
  return (
    <div
      style={{
        background: '#294535',
        padding: 4,
        borderRadius: 6,
        display: 'inline-flex',
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-gold.svg" alt="Brioche" style={{ maxWidth: '100%', maxHeight: '100%' }} />
    </div>
  )
}
