import React from 'react'

/** Gold Brioche logo on brand green, used on the admin login screen. */
export default function Logo() {
  return (
    <div
      style={{
        background: '#294535',
        padding: '24px 32px',
        borderRadius: 12,
        display: 'inline-flex',
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-gold.svg" alt="Brioche" style={{ height: 72, width: 'auto' }} />
    </div>
  )
}
