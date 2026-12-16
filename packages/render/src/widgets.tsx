import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html'
import type { ReactNode } from 'react'

import type { RenderContext, Widget } from './types'
import { clean, color, media, mediaSrc, num, pick, px, safeHref, str } from './utils'

type Props = { w: Widget; ctx: RenderContext }
type S = Record<string, unknown>

const ALIGN = ['left', 'center', 'right'] as const
const st = (w: Widget): S => (w.style && typeof w.style === 'object' ? (w.style as S) : {})

/** Style commun : alignement, couleur, espace en dessous. */
const base = (w: Widget, extra: Record<string, unknown> = {}) => {
  const s = st(w)
  return clean({
    textAlign: pick(s.align, ALIGN),
    color: color(s.color),
    marginBottom: px(s.marginBottom, 0, 400),
    ...extra,
  })
}

const MaybeLink = ({ href, newTab, children }: { href?: string; newTab?: boolean; children: ReactNode }) =>
  href ? (
    <a href={href} {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  ) : (
    <>{children}</>
  )

const Heading = ({ w }: Props) => {
  const Tag = pick(w.tag, ['h1', 'h2', 'h3', 'h4'] as const) ?? 'h2'
  const size = pick(st(w).size, ['s', 'm', 'l', 'xl'] as const)
  return (
    <Tag className={`g-heading${size ? ` g-size-${size}` : ''}`} style={base(w)}>
      {str(w.text)}
    </Tag>
  )
}

const Text = ({ w }: Props) => {
  let html = ''
  try {
    html = w.content && typeof w.content === 'object' ? convertLexicalToHTML({ data: w.content as never, disableContainer: true }) : ''
  } catch {
    html = ''
  }
  return <div className="g-text" style={base(w)} dangerouslySetInnerHTML={{ __html: html }} />
}

const ImageW = ({ w, ctx }: Props) => {
  const m = media(w.image as never)
  if (!m) return null
  const s = st(w)
  const width = num(s.width, 10, 100)
  const align = pick(s.align, ALIGN) ?? 'center'
  const img = (
    <img
      src={mediaSrc(m, ctx, 'large')}
      alt={m.alt ?? ''}
      width={m.width ?? undefined}
      height={m.height ?? undefined}
      loading="lazy"
      decoding="async"
      style={clean({ borderRadius: px(s.radius, 0, 100) })}
    />
  )
  return (
    <figure
      className={`g-image g-align-${align}`}
      style={clean({ width: width ? `${width}%` : undefined, marginBottom: px(s.marginBottom, 0, 400) })}
    >
      <MaybeLink href={safeHref(w.link)}>{img}</MaybeLink>
      {str(w.caption) && <figcaption>{str(w.caption)}</figcaption>}
    </figure>
  )
}

const Button = ({ w }: Props) => {
  const s = st(w)
  const variant = pick(s.variant, ['solid', 'outline', 'link'] as const) ?? 'solid'
  const size = pick(s.size, ['s', 'm', 'l'] as const) ?? 'm'
  const href = safeHref(w.link) ?? '#'
  return (
    <div className="g-btn-wrap" style={clean({ textAlign: pick(s.align, ALIGN), marginBottom: px(s.marginBottom, 0, 400) })}>
      <a
        className={`g-btn g-btn-${variant} g-btn-${size}`}
        href={href}
        style={clean({ '--g-btn': color(s.color) } as never)}
        {...(w.newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {str(w.label)}
      </a>
    </div>
  )
}

const IconBox = ({ w }: Props) => {
  const s = st(w)
  const href = safeHref(w.link)
  return (
    <div className={`g-iconbox${s.card ? ' g-card' : ''}`} style={base(w)}>
      {str(w.icon) && (
        <div className="g-iconbox-icon" aria-hidden="true" style={clean({ color: color(s.iconColor) })}>
          {str(w.icon)}
        </div>
      )}
      <h3 className="g-iconbox-title">
        <MaybeLink href={href}>{str(w.title)}</MaybeLink>
      </h3>
      {str(w.text) && <p className="g-iconbox-text">{str(w.text)}</p>}
    </div>
  )
}

const PriceCard = ({ w }: Props) => {
  const s = st(w)
  const features = Array.isArray(w.features) ? (w.features as { text?: string }[]) : []
  const href = safeHref(w.buttonLink)
  return (
    <div
      className={`g-price g-card${w.featured ? ' g-price-featured' : ''}`}
      style={clean({ '--g-accent': color(s.accentColor), marginBottom: px(s.marginBottom, 0, 400) } as never)}
    >
      {str(w.badge) && <span className="g-price-badge">{str(w.badge)}</span>}
      <h3 className="g-price-title">{str(w.title)}</h3>
      <p className="g-price-amount">
        <strong>{str(w.price)}</strong>
        {str(w.period) && <span> {str(w.period)}</span>}
      </p>
      {features.length > 0 && (
        <ul className="g-price-features">
          {features.map((f, i) => (str(f?.text) ? <li key={i}>{f.text}</li> : null))}
        </ul>
      )}
      {str(w.buttonLabel) && href && (
        <a className="g-btn g-btn-solid g-btn-m" href={href}>
          {str(w.buttonLabel)}
        </a>
      )}
    </div>
  )
}

const Faq = ({ w }: Props) => {
  const items = Array.isArray(w.items) ? (w.items as { question?: string; answer?: string }[]) : []
  const openFirst = Boolean(st(w).openFirst)
  return (
    <div className="g-faq" style={base(w)}>
      {items.map((it, i) =>
        str(it?.question) ? (
          <details key={i} className="g-faq-item" open={openFirst && i === 0}>
            <summary>{it.question}</summary>
            <p>{it.answer}</p>
          </details>
        ) : null,
      )}
    </div>
  )
}

const Testimonial = ({ w, ctx }: Props) => {
  const s = st(w)
  const rating = num(w.rating, 1, 5)
  const photo = media(w.photo as never)
  return (
    <figure className={`g-testimonial${s.card ? ' g-card' : ''}`} style={base(w)}>
      {rating && (
        <div className="g-stars" aria-label={`${Math.round(rating)} sur 5`}>
          {'★'.repeat(Math.round(rating))}
          <span className="g-stars-off">{'★'.repeat(5 - Math.round(rating))}</span>
        </div>
      )}
      <blockquote>{str(w.quote)}</blockquote>
      <figcaption>
        {photo && <img src={mediaSrc(photo, ctx, 'thumbnail')} alt="" width={48} height={48} loading="lazy" />}
        <span>
          <strong>{str(w.author)}</strong>
          {str(w.role) && <small>{str(w.role)}</small>}
        </span>
      </figcaption>
    </figure>
  )
}

const Gallery = ({ w, ctx }: Props) => {
  const s = st(w)
  const images = (Array.isArray(w.images) ? w.images : []).map((m) => media(m as never)).filter(Boolean)
  return (
    <div
      className="g-gallery"
      style={clean({
        gridTemplateColumns: `repeat(${num(s.columns, 1, 6) ?? 3}, minmax(0, 1fr))`,
        gap: px(s.gap, 0, 64),
        marginBottom: px(s.marginBottom, 0, 400),
      })}
    >
      {images.map((m, i) => (
        <img
          key={i}
          src={mediaSrc(m!, ctx, 'medium')}
          alt={m!.alt ?? ''}
          loading="lazy"
          decoding="async"
          style={clean({ borderRadius: px(s.radius, 0, 64) })}
        />
      ))}
    </div>
  )
}

const ContactInfo = ({ w, ctx }: Props) => {
  const c = ctx.settings?.contact ?? {}
  const phone = str(c.phone)
  const email = str(c.email)
  return (
    <div className="g-contact" style={base(w)}>
      <dl>
        {w.showPhone !== false && phone && (
          <>
            <dt>Téléphone</dt>
            <dd>
              <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>
            </dd>
          </>
        )}
        {w.showEmail !== false && email && (
          <>
            <dt>E-mail</dt>
            <dd>
              <a href={`mailto:${email}`}>{email}</a>
            </dd>
          </>
        )}
        {w.showAddress !== false && str(c.address) && (
          <>
            <dt>Adresse</dt>
            <dd className="g-pre">{c.address}</dd>
          </>
        )}
        {w.showArea !== false && str(c.serviceArea) && (
          <>
            <dt>Zone d’intervention</dt>
            <dd>{c.serviceArea}</dd>
          </>
        )}
        {str(w.hours) && (
          <>
            <dt>Horaires</dt>
            <dd className="g-pre">{str(w.hours)}</dd>
          </>
        )}
      </dl>
    </div>
  )
}

const MapW = ({ w }: Props) => {
  const lat = num(w.latitude, -90, 90)
  const lon = num(w.longitude, -180, 180)
  if (lat === undefined || lon === undefined) return null
  const s = st(w)
  const zoom = num(w.zoom, 3, 18) ?? 11
  const dLon = (360 / 2 ** zoom) * 1.6
  const dLat = dLon * 0.55
  const bbox = [lon - dLon, lat - dLat, lon + dLon, lat + dLat].map((n) => n.toFixed(5)).join(',')
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lon}`
  return (
    <div className="g-map" style={clean({ marginBottom: px(s.marginBottom, 0, 400) })}>
      <iframe
        title={str(w.label) ?? 'Carte'}
        src={src}
        loading="lazy"
        style={clean({ height: px(s.height, 150, 900) ?? '320px', borderRadius: px(s.radius, 0, 64) })}
      />
      <a className="g-map-link" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=${zoom}/${lat}/${lon}`}>
        {str(w.label) ?? 'Voir la carte en grand'}
      </a>
    </div>
  )
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

const GoogleReviewsW = ({ w, ctx }: Props) => {
  const data = ctx.googleReviews
  const s = st(w)
  if (!data) {
    return ctx.editing ? (
      <div className="g-greviews-empty" style={base(w)}>
        Avis Google : renseigne la clé API et ton établissement dans <strong>Globals → Avis Google</strong>.
      </div>
    ) : null
  }
  const min = Number(w.minRating ?? 1) || 1
  const max = num(w.max, 1, 5) ?? 3
  const reviews = (data.reviews ?? []).filter((r) => (r.rating ?? 0) >= min && str(r.text)).slice(0, max)
  const href = safeHref(data.mapsUrl)
  const cols = num(s.columns, 1, 3) ?? Math.min(3, Math.max(1, reviews.length))
  return (
    <div className="g-greviews" style={base(w)}>
      {w.showSummary !== false && data.rating !== undefined && (
        <div className="g-greviews-summary">
          <span className="g-greviews-score">{data.rating.toFixed(1).replace('.', ',')}</span>
          <span className="g-stars" aria-label={`${data.rating} sur 5`}>
            {'★'.repeat(Math.round(data.rating))}
            <span className="g-stars-off">{'★'.repeat(5 - Math.round(data.rating))}</span>
          </span>
          <span className="g-greviews-count">
            {data.count ?? 0} avis <span className="g-greviews-google">Google</span>
          </span>
        </div>
      )}
      <div className="g-greviews-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {reviews.map((r, i) => (
          <figure key={i} className="g-greviews-card g-card">
            <div className="g-stars" aria-label={`${r.rating} sur 5`}>
              {'★'.repeat(Math.round(r.rating ?? 0))}
              <span className="g-stars-off">{'★'.repeat(5 - Math.round(r.rating ?? 0))}</span>
            </div>
            <blockquote>{r.text}</blockquote>
            <figcaption>
              <span className="g-greviews-avatar" aria-hidden="true">
                {initials(r.author ?? '?')}
              </span>
              <span>
                {safeHref(r.authorUrl) ? (
                  <a href={safeHref(r.authorUrl)} target="_blank" rel="noopener noreferrer nofollow">
                    {r.author}
                  </a>
                ) : (
                  <strong>{r.author}</strong>
                )}
                {str(r.when) && <small>{r.when} · Google</small>}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      {href && (
        <p className="g-greviews-link">
          <a href={href} target="_blank" rel="noopener noreferrer">
            {str(w.linkLabel) ?? 'Voir tous les avis sur Google'}
          </a>
        </p>
      )}
    </div>
  )
}

const Spacer = ({ w }: Props) => <div className="g-spacer" aria-hidden="true" style={{ height: px(w.height, 4, 400) ?? '32px' }} />

export const WIDGETS: Record<string, (p: Props) => ReactNode> = {
  heading: Heading,
  text: Text,
  image: ImageW,
  button: Button,
  iconBox: IconBox,
  priceCard: PriceCard,
  faq: Faq,
  testimonial: Testimonial,
  googleReviews: GoogleReviewsW,
  gallery: Gallery,
  contactInfo: ContactInfo,
  map: MapW,
  spacer: Spacer,
}
