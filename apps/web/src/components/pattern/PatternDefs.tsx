import { MOTIF_D } from './data.generated'

/**
 * The motif outlines, defined once per document; every <Pattern> draws them with <use>.
 * Mounted once by SiteFooter (a layout-level component, so it is on every page and persists
 * across client navigations). Ids are `bp-<motif>` and `bp-<motif>-<orientation>`.
 */
export function PatternDefs() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    >
      <defs>
        {MOTIF_D.map((d, m) => (
          <path key={m} id={`bp-${m}`} d={d} />
        ))}
        {MOTIF_D.flatMap((_, m) =>
          [1, 2, 3].map((o) => (
            <use
              key={`${m}-${o}`}
              id={`bp-${m}-${o}`}
              href={`#bp-${m}`}
              transform={`scale(${o & 1 ? -1 : 1} ${o & 2 ? -1 : 1})`}
            />
          )),
        )}
      </defs>
    </svg>
  )
}
