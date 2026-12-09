import type { RenderContext } from './types'
import { clean, color, media, mediaSrc, num, pick, px, safeHref, str } from './utils'

type S = Record<string, unknown>
type Link = { label?: string | null; link?: string | null }
type MenuItem = Link & { children?: Link[] | null }

export type HeaderData = {
  menu?: MenuItem[] | null
  cta?: Link | null
  topBar?: { enabled?: boolean | null; text?: string | null; showPhone?: boolean | null; showEmail?: boolean | null } | null
  style?: S | null
}

export type FooterData = {
  about?: string | null
  columns?: { title?: string | null; links?: Link[] | null }[] | null
  showContact?: boolean | null
  showSocials?: boolean | null
  legalLinks?: Link[] | null
  copyright?: string | null
  style?: S | null
}

const st = (x?: { style?: S | null } | null): S => (x?.style && typeof x.style === 'object' ? x.style : {})
const tel = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

const A = ({ l, className }: { l: Link; className?: string }) => {
  const href = safeHref(l.link)
  const external = href?.startsWith('http')
  return href && str(l.label) ? (
    <a className={className} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {l.label}
    </a>
  ) : null
}

const Menu = ({ items }: { items: MenuItem[] }) => (
  <ul className="g-menu">
    {items.map((it, i) => {
      const kids = (it.children ?? []).filter((c) => str(c.label) && safeHref(c.link))
      return (
        <li key={i} className={kids.length ? 'g-has-sub' : undefined}>
          <A l={it} />
          {kids.length > 0 && (
            <ul className="g-sub">
              {kids.map((c, j) => (
                <li key={j}>
                  <A l={c} />
                </li>
              ))}
            </ul>
          )}
        </li>
      )
    })}
  </ul>
)

/** En-tête : sans JavaScript (menu mobile en <details>, sous-menus au survol ou au clavier). */
export const HeaderView = ({ header, ctx }: { header?: HeaderData | null; ctx: RenderContext }) => {
  const s = st(header)
  const layout = pick(s.layout, ['classic', 'center-menu', 'stacked'] as const) ?? 'classic'
  const settings = ctx.settings
  const logo = media(settings?.logo)
  const name = str(settings?.siteName) ?? ''
  const items = (header?.menu ?? []).filter((m) => str(m.label) && safeHref(m.link))
  const cta = header?.cta && str(header.cta.label) && safeHref(header.cta.link) ? header.cta : undefined
  const top = header?.topBar
  const phone = str(settings?.contact?.phone)
  const email = str(settings?.contact?.email)
  const logoH = num(s.logoHeight, 20, 120) ?? 44

  const showTop = Boolean(top?.enabled && (str(top.text) || (top.showPhone !== false && phone) || (top.showEmail && email)))

  return (
    <header
      className={`g-header g-header-${layout}${s.sticky ? ' g-header-sticky' : ''}`}
      style={clean({ backgroundColor: color(s.background), color: color(s.textColor) })}
    >
      {showTop && (
        <div className="g-topbar" style={clean({ backgroundColor: color(s.topBarBackground), color: color(s.topBarText) })}>
          <div className="g-container g-topbar-inner">
            {str(top?.text) && <span>{top!.text}</span>}
            <span className="g-topbar-contact">
              {top?.showPhone !== false && phone && <a href={tel(phone)}>{phone}</a>}
              {top?.showEmail && email && <a href={`mailto:${email}`}>{email}</a>}
            </span>
          </div>
        </div>
      )}
      <div className="g-container g-header-inner">
        <a className="g-logo" href={ctx.homeHref ?? '/'} aria-label={name || 'Accueil'}>
          {logo ? (
            <img src={mediaSrc(logo, ctx)} alt={name} style={{ height: px(logoH, 20, 120), width: 'auto' }} />
          ) : (
            <span>{name}</span>
          )}
        </a>
        {(items.length > 0 || cta) && (
          <>
            {/* Ordinateur : menu toujours visible */}
            <nav className="g-nav g-nav-desktop" aria-label="Menu principal">
              {items.length > 0 && <Menu items={items} />}
              {cta && <A l={cta} className="g-btn g-btn-solid g-btn-m g-header-cta" />}
            </nav>
            {/* Mobile : menu repliable, sans JavaScript */}
            <details className="g-nav-mobile">
              <summary aria-label="Ouvrir le menu">
                <span className="g-burger" aria-hidden="true" />
              </summary>
              <nav className="g-nav" aria-label="Menu mobile">
                {items.length > 0 && <Menu items={items} />}
                {cta && <A l={cta} className="g-btn g-btn-solid g-btn-m g-header-cta" />}
              </nav>
            </details>
          </>
        )}
      </div>
    </header>
  )
}

export const FooterView = ({ footer, ctx }: { footer?: FooterData | null; ctx: RenderContext }) => {
  const s = st(footer)
  const settings = ctx.settings
  const name = str(settings?.siteName) ?? ''
  const c = settings?.contact ?? {}
  const socials = (settings?.socials ?? []).filter((x) => str(x.label) && safeHref(x.url))
  const cols = (footer?.columns ?? []).filter((col) => str(col.title))
  const legal = (footer?.legalLinks ?? []).filter((l) => str(l.label) && safeHref(l.link))
  const year = String(new Date().getFullYear())
  const copyright = (str(footer?.copyright) ?? `© {année} ${name}`).replace(/\{ann[ée]e\}/g, year)
  const showContact = footer?.showContact !== false && (str(c.phone) || str(c.email) || str(c.address))
  const showSocials = footer?.showSocials !== false && socials.length > 0

  return (
    <footer className="g-footer" style={clean({ backgroundColor: color(s.background), color: color(s.textColor) })}>
      <div className="g-container">
        <div className="g-footer-grid">
          {(str(footer?.about) || name) && (
            <div className="g-footer-about">
              <strong className="g-footer-name">{name}</strong>
              {str(footer?.about) && <p>{footer!.about}</p>}
              {showSocials && (
                <ul className="g-socials">
                  {socials.map((x, i) => (
                    <li key={i}>
                      <A l={{ label: x.label, link: x.url }} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {cols.map((col, i) => (
            <div key={i}>
              <strong className="g-footer-title">{col.title}</strong>
              <ul className="g-footer-links">
                {(col.links ?? []).map((l, j) => (
                  <li key={j}>
                    <A l={l} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {showContact && (
            <div>
              <strong className="g-footer-title">Contact</strong>
              <ul className="g-footer-links">
                {str(c.phone) && (
                  <li>
                    <a href={tel(c.phone!)}>{c.phone}</a>
                  </li>
                )}
                {str(c.email) && (
                  <li>
                    <a href={`mailto:${c.email}`}>{c.email}</a>
                  </li>
                )}
                {str(c.address) && <li className="g-pre">{c.address}</li>}
              </ul>
            </div>
          )}
        </div>
        <div className="g-footer-bottom">
          <span>{copyright}</span>
          {legal.length > 0 && (
            <ul className="g-legal">
              {legal.map((l, i) => (
                <li key={i}>
                  <A l={l} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  )
}
