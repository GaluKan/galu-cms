/**
 * Petits raccourcis pour écrire les kits lisiblement :
 * section(), col(), et un widget par fonction.
 */

type W = Record<string, unknown>
type Style = Record<string, unknown>

// ----- Texte riche (format Lexical de Payload) -----
const text = (t: string, format = 0) => ({ type: 'text', version: 1, text: t, format, detail: 0, mode: 'normal', style: '' })
const block = (type: string, children: unknown[], extra: W = {}) => ({
  type,
  version: 1,
  direction: 'ltr',
  format: '',
  indent: 0,
  children,
  ...extra,
})

/** « **gras** » est mis en gras. */
const inline = (s: string) =>
  s
    .split(/(\*\*[^*]+\*\*)/g)
    .filter(Boolean)
    .map((part) => (part.startsWith('**') ? text(part.slice(2, -2), 1) : text(part)))

export const p = (s: string) => block('paragraph', inline(s), { textFormat: 0 })
export const h = (s: string, tag: 'h2' | 'h3' = 'h2') => block('heading', inline(s), { tag })
export const ul = (...items: string[]) =>
  block(
    'list',
    items.map((it, i) => block('listitem', inline(it), { value: i + 1 })),
    { listType: 'bullet', start: 1, tag: 'ul' },
  )
export const rich = (...children: unknown[]) => ({ root: block('root', children) })

// ----- Structure -----
export const section = (name: string, columns: unknown[], style: Style = {}) => ({ name, columns, style })
export const col = (widgets: unknown[], style: Style = {}) => ({ widgets, style })

// ----- Widgets -----
export const heading = (t: string, tag: 'h1' | 'h2' | 'h3' | 'h4' = 'h2', style: Style = {}) => ({
  blockType: 'heading',
  text: t,
  tag,
  style,
})
export const textW = (content: unknown, style: Style = {}) => ({ blockType: 'text', content, style })
export const button = (label: string, link: string, style: Style = {}) => ({ blockType: 'button', label, link, style })
export const iconBox = (icon: string, title: string, t: string, link?: string, style: Style = {}) => ({
  blockType: 'iconBox',
  icon,
  title,
  text: t,
  link,
  style: { align: 'center', card: true, ...style },
})
export const priceCard = (
  title: string,
  price: string,
  period: string,
  features: string[],
  opts: { featured?: boolean; badge?: string; buttonLabel?: string; buttonLink?: string } = {},
) => ({
  blockType: 'priceCard',
  title,
  price,
  period,
  features: features.map((t) => ({ text: t })),
  featured: opts.featured ?? false,
  badge: opts.badge,
  buttonLabel: opts.buttonLabel ?? 'Demander un devis',
  buttonLink: opts.buttonLink ?? '/contact',
})
export const faq = (items: [string, string][], style: Style = {}) => ({
  blockType: 'faq',
  items: items.map(([question, answer]) => ({ question, answer })),
  style,
})
export const testimonial = (quote: string, author: string, role: string, rating = 5, style: Style = {}) => ({
  blockType: 'testimonial',
  quote,
  author,
  role,
  rating,
  style: { card: true, ...style },
})
export const image = (imageRef: unknown, style: Style = {}) => ({ blockType: 'image', image: imageRef, style })
export const gallery = (images: unknown[], style: Style = {}) => ({ blockType: 'gallery', images, style })
export const contactInfo = (hours: string, style: Style = {}) => ({ blockType: 'contactInfo', hours, style })
export const map = (label: string, latitude: number, longitude: number, zoom = 11, style: Style = {}) => ({
  blockType: 'map',
  label,
  latitude,
  longitude,
  zoom,
  style,
})
export const spacer = (height = 32) => ({ blockType: 'spacer', height })
