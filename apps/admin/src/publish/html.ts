import type { ReactNode } from 'react'

/**
 * Mini-moteur « React → HTML statique » pour l'export du site.
 * Next.js interdit react-dom/server dans le code de l'application ; les composants
 * de @galu-cms/render sont simples (pas de hooks, pas d'état), on les sérialise donc ici.
 */

const ELEMENT = new Set([Symbol.for('react.transitional.element'), Symbol.for('react.element')])
const FRAGMENT = Symbol.for('react.fragment')
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'])
const BOOLEAN = new Set(['open', 'hidden', 'disabled', 'checked', 'selected', 'allowfullscreen', 'async', 'defer', 'required'])
// Propriétés CSS sans unité (comme React)
const UNITLESS = new Set(['opacity', 'zIndex', 'fontWeight', 'lineHeight', 'flex', 'flexGrow', 'flexShrink', 'order', 'zoom', 'gridRow', 'gridColumn'])
const ATTR: Record<string, string> = { className: 'class', htmlFor: 'for' }

export const escapeHtml = (s: unknown) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const styleToString = (style: Record<string, unknown>) =>
  Object.entries(style)
    .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false)
    .map(([k, v]) => {
      const prop = k.startsWith('--') ? k : k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`).replace(/^ms-/, '-ms-')
      const value = typeof v === 'number' && v !== 0 && !UNITLESS.has(k) && !k.startsWith('--') ? `${v}px` : String(v)
      return `${prop}:${value}`
    })
    .join(';')

type El = { $$typeof: symbol; type: unknown; props: Record<string, unknown> }

export function renderToHtml(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'bigint') return escapeHtml(node)
  if (Array.isArray(node)) return node.map(renderToHtml).join('')
  if (typeof node !== 'object' || !ELEMENT.has((node as unknown as El).$$typeof)) return ''

  const { type, props } = node as unknown as El
  if (type === FRAGMENT) return renderToHtml(props.children as ReactNode)
  if (typeof type === 'function') return renderToHtml((type as (p: unknown) => ReactNode)(props))
  if (typeof type !== 'string') return ''

  let attrs = ''
  for (const [k, v] of Object.entries(props)) {
    if (k === 'children' || k === 'dangerouslySetInnerHTML' || k === 'key' || k === 'ref' || /^on[A-Z]/.test(k)) continue
    if (v === undefined || v === null || v === false) continue
    const name = ATTR[k] ?? k
    if (k === 'style') {
      const css = styleToString(v as Record<string, unknown>)
      if (css) attrs += ` style="${escapeHtml(css)}"`
    } else if (v === true) {
      attrs += BOOLEAN.has(name.toLowerCase()) || name.startsWith('aria-') || name.startsWith('data-') ? ` ${name}${name.startsWith('aria-') ? '="true"' : ''}` : ''
    } else {
      attrs += ` ${name}="${escapeHtml(v)}"`
    }
  }

  if (VOID.has(type)) return `<${type}${attrs}>`
  const inner = props.dangerouslySetInnerHTML
    ? String((props.dangerouslySetInnerHTML as { __html?: string }).__html ?? '')
    : renderToHtml(props.children as ReactNode)
  return `<${type}${attrs}>${inner}</${type}>`
}
