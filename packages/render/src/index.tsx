import type { CSSProperties } from 'react'

import type { RenderContext, Section, ThemeData } from './types'
import { clean, color, media, mediaSrc, num, pick, px } from './utils'
import { WIDGETS } from './widgets'
import { FooterView, HeaderView, type FooterData, type HeaderData } from './chrome'

export * from './types'
export { FooterView, HeaderView, type FooterData, type HeaderData } from './chrome'
export { themeVars } from './utils'
export { galuCss } from './css'
import { themeVars } from './utils'

type S = Record<string, unknown>
const st = (x: { style?: unknown }): S => (x.style && typeof x.style === 'object' ? (x.style as S) : {})

const WIDTHS = ['auto', '25', '33', '50', '66', '75', '100'] as const

export const SectionView = ({ section, ctx }: { section: Section; ctx: RenderContext }) => {
  const s = st(section)
  const bgImage = media(s.backgroundImage as never)
  const overlay = num(s.overlay, 0, 90)
  const width = pick(s.width, ['boxed', 'narrow', 'full'] as const) ?? 'boxed'
  const columns = section.columns ?? []
  const anchor = typeof s.anchor === 'string' && /^[a-z][a-z0-9-]*$/.test(s.anchor) ? s.anchor : undefined

  const style = clean({
    backgroundColor: color(s.background),
    color: color(s.textColor),
    paddingTop: px(s.paddingTop, 0, 400),
    paddingBottom: px(s.paddingBottom, 0, 400),
    backgroundImage: bgImage
      ? `${overlay ? `linear-gradient(rgba(0,0,0,${overlay / 100}), rgba(0,0,0,${overlay / 100})), ` : ''}url("${mediaSrc(bgImage, ctx, 'large')}")`
      : undefined,
  })

  return (
    <section id={anchor} className={`g-section${bgImage ? ' g-section-bg' : ''}`} style={style}>
      <div className={`g-container g-container-${width}`}>
        <div
          className="g-row"
          style={clean({ gap: px(s.gap, 0, 120), '--g-gap': px(s.gap, 0, 120), alignItems: pick(s.verticalAlign, ['start', 'center', 'end'] as const) } as CSSProperties)}
        >
          {columns.map((col, i) => {
            const cs = st(col)
            const w = pick(cs.width, WIDTHS) ?? 'auto'
            return (
              <div
                key={col.id ?? i}
                className={`g-col g-col-${w}`}
                style={clean({ backgroundColor: color(cs.background), padding: px(cs.padding, 0, 200) })}
              >
                {(col.widgets ?? []).map((widget, j) => {
                  const W = WIDGETS[widget.blockType]
                  return W ? <W key={widget.id ?? j} w={widget} ctx={ctx} /> : null
                })}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export type PageProps = {
  layout?: Section[] | null
  theme?: ThemeData | null
  header?: HeaderData | null
  footer?: FooterData | null
} & RenderContext

/** Rend une page complète (sans <html>/<body>) : sections > colonnes > widgets. */
export const PageView = ({ layout, theme, header, footer, settings, mediaUrl, homeHref, googleReviews, editing }: PageProps) => {
  const ctx: RenderContext = { settings, mediaUrl, homeHref, googleReviews, editing }
  return (
    <div className="g-page" style={themeVars(theme) as CSSProperties}>
      {header !== undefined && <HeaderView header={header} ctx={ctx} />}
      <main className="g-main">
        {(layout ?? []).map((section, i) => (
          <SectionView key={section.id ?? i} section={section} ctx={ctx} />
        ))}
      </main>
      {footer !== undefined && <FooterView footer={footer} ctx={ctx} />}
    </div>
  )
}
