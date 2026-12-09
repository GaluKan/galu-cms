import type { CSSProperties } from 'react'

import type { Media, MediaRef, RenderContext, ThemeData } from './types'

const THEME_WORDS: Record<string, string> = {
  primary: 'var(--g-primary)',
  secondary: 'var(--g-secondary)',
  text: 'var(--g-text)',
  background: 'var(--g-bg)',
  surface: 'var(--g-surface)',
  white: '#ffffff',
  black: '#000000',
}

/** Couleur saisie dans l'admin → valeur CSS sûre (mot du thème ou code hexadécimal), sinon rien. */
export const color = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const v = value.trim().toLowerCase()
  if (THEME_WORDS[v]) return THEME_WORDS[v]
  return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(v) ? v : undefined
}

export const num = (value: unknown, min = -Infinity, max = Infinity): number | undefined =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : undefined

export const px = (value: unknown, min = 0, max = 2000) => {
  const n = num(value, min, max)
  return n === undefined ? undefined : `${n}px`
}

export const pick = <T extends string>(value: unknown, allowed: readonly T[]): T | undefined =>
  typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : undefined

export const str = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() !== '' ? value : undefined

/** N'autorise que les liens http(s), mailto, tel, chemins et ancres (pas de javascript:). */
export const safeHref = (value: unknown): string | undefined => {
  const v = str(value)?.trim()
  if (!v) return undefined
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(v)) return v
  if (/^[a-z0-9-]+(\/[a-z0-9-]*)*$/i.test(v)) return `/${v}`
  return undefined
}

export const media = (ref: MediaRef): Media | undefined =>
  ref && typeof ref === 'object' && typeof ref.url === 'string' ? ref : undefined

export const mediaSrc = (m: Media, ctx: RenderContext, size?: string) => {
  const url = (size && m.sizes?.[size]?.url) || m.url || ''
  return ctx.mediaUrl ? ctx.mediaUrl(url) : url
}

/** Supprime les clés vides pour garder un HTML propre. */
export const clean = (style: CSSProperties): CSSProperties | undefined => {
  const out: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(style)) if (v !== undefined && v !== null && v !== '') out[k] = v
  return Object.keys(out).length ? (out as CSSProperties) : undefined
}

const FONTS: Record<string, string> = {
  system: "system-ui, -apple-system, 'Segoe UI', Roboto, Ubuntu, sans-serif",
  rounded: "ui-rounded, 'SF Pro Rounded', 'Nunito', 'Varela Round', system-ui, sans-serif",
  serif: "ui-serif, Georgia, 'Times New Roman', serif",
  mono: "ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace",
}

const hex = (v: unknown, fallback: string) =>
  typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v) ? v : fallback

/** Variables CSS du thème, posées sur l'élément racine de la page. */
export const themeVars = (t?: ThemeData | null): CSSProperties =>
  ({
    '--g-primary': hex(t?.primary, '#2563eb'),
    '--g-secondary': hex(t?.secondary, '#0f172a'),
    '--g-text': hex(t?.text, '#1f2937'),
    '--g-bg': hex(t?.background, '#ffffff'),
    '--g-surface': hex(t?.surface, '#f3f4f6'),
    '--g-font-heading': FONTS[t?.headingFont ?? 'system'] ?? FONTS.system,
    '--g-font-body': FONTS[t?.bodyFont ?? 'system'] ?? FONTS.system,
    '--g-radius': `${num(t?.radius, 0, 40) ?? 10}px`,
    '--g-container': `${num(t?.containerWidth, 720, 1600) ?? 1140}px`,
  }) as CSSProperties
