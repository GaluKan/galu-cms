import {
  galuCss,
  PageView,
  type FooterData,
  type HeaderData,
  type Section,
  type SiteSettingsData,
  type ThemeData,
} from '@galu-cms/render'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'

import { MEDIA_DIR } from '../collections/Media'
import { renderToHtml } from './html'

/**
 * Génère le site statique complet en mémoire, directement depuis l'admin :
 * une page HTML par page publiée, les médias, 404, sitemap et robots.txt.
 * Aucun JavaScript côté visiteur.
 */

export type SiteFile = { path: string; data: Buffer }

export type ExportOptions = {
  /** Sous-dossier, ex. « /mon-site » pour GitHub Pages d'un dépôt. */
  basePath?: string | null
  /** Adresse finale, ex. https://mon-site.fr (sitemap, liens de partage). */
  siteUrl?: string | null
}

const MEDIA_PREFIX = '/api/media/file/'

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const pagePath = (slug: string) => (slug === 'accueil' ? 'index.html' : `${slug}/index.html`)
const pageUrl = (slug: string) => (slug === 'accueil' ? '/' : `/${slug}/`)

/** Préfixe les liens internes (/contact, /media/…) par le sous-dossier. */
const withBase = (html: string, base: string) =>
  base
    ? html
        .replace(/(\s(?:href|src))="\/(?!\/)/g, `$1="${base}/`)
        .replace(/url\((&quot;|")\/(?!\/)/g, `url($1${base}/`)
    : html

export async function exportSite(payload: Payload, opts: ExportOptions = {}) {
  const base = (opts.basePath || '').replace(/\/$/, '')
  const siteUrl = (opts.siteUrl || '').replace(/\/$/, '')

  const [pages, theme, settings, header, footer] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: { _status: { equals: 'published' } },
      depth: 2,
      pagination: false,
      overrideAccess: true,
    }),
    payload.findGlobal({ slug: 'theme', depth: 0 }),
    payload.findGlobal({ slug: 'site-settings', depth: 1 }),
    payload.findGlobal({ slug: 'header', depth: 0 }),
    payload.findGlobal({ slug: 'footer', depth: 0 }),
  ])

  if (pages.docs.length === 0) {
    throw new Error('Aucune page publiée : publie au moins une page (adresse « accueil » pour la page d’accueil).')
  }

  // Médias utilisés (toutes tailles d'image comprises)
  const mediaFiles = new Set<string>()
  const walk = (v: unknown) => {
    if (Array.isArray(v)) return v.forEach(walk)
    if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (k === 'url' && typeof x === 'string' && x.startsWith(MEDIA_PREFIX)) mediaFiles.add(x)
        else walk(x)
      }
    }
  }
  walk([pages.docs, settings])

  const mediaUrl = (url: string) =>
    url.startsWith(MEDIA_PREFIX) ? `/media/${url.slice(MEDIA_PREFIX.length).split('?')[0]}` : url

  const files: SiteFile[] = []
  const add = (p: string, data: string | Buffer) => files.push({ path: p, data: typeof data === 'string' ? Buffer.from(data) : data })

  const siteName = settings?.siteName || ''
  const common = {
    theme: theme as ThemeData,
    settings: settings as SiteSettingsData,
    header: header as HeaderData,
    footer: footer as FooterData,
    mediaUrl,
    homeHref: '/',
  }

  const doc = ({
    title,
    description,
    canonical,
    image,
    body,
    noindex,
  }: {
    title: string
    description?: string | null
    canonical?: string
    image?: string
    body: string
    noindex?: boolean
  }) =>
    withBase(
      `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}">\n` : ''}${canonical ? `<link rel="canonical" href="${esc(canonical)}">\n` : ''}${noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
${description ? `<meta property="og:description" content="${esc(description)}">\n` : ''}${image ? `<meta property="og:image" content="${esc(image)}">\n` : ''}<meta name="generator" content="Galu CMS">
<style>body{margin:0}${galuCss}</style>
</head>
<body>
${body}
</body>
</html>
`,
      base,
    )

  for (const page of pages.docs) {
    const seo = (page.seo ?? {}) as { metaTitle?: string | null; metaDescription?: string | null; ogImage?: unknown }
    const title = seo.metaTitle || (siteName && page.slug !== 'accueil' ? `${page.title} · ${siteName}` : page.title)
    const og = seo.ogImage && typeof seo.ogImage === 'object' ? (seo.ogImage as { url?: string }).url : undefined
    const body = renderToHtml(<PageView layout={(page.layout ?? []) as Section[]} {...common} />)
    add(
      pagePath(page.slug),
      doc({
        title,
        description: seo.metaDescription,
        canonical: siteUrl ? siteUrl + base + pageUrl(page.slug) : undefined,
        image: og && siteUrl ? siteUrl + base + mediaUrl(og) : undefined,
        body,
      }),
    )
  }

  // Page 404 (utilisée par GitHub Pages, Netlify et la plupart des hébergeurs)
  const notFound: Section[] = [
    {
      style: { paddingTop: 120, paddingBottom: 120, width: 'narrow' },
      columns: [
        {
          widgets: [
            { blockType: 'heading', text: 'Page introuvable', tag: 'h1', style: { align: 'center' } },
            {
              blockType: 'button',
              label: 'Retour à l’accueil',
              link: '/',
              style: { align: 'center' },
            },
          ],
        },
      ],
    },
  ]
  add('404.html', doc({ title: `Page introuvable${siteName ? ` · ${siteName}` : ''}`, body: renderToHtml(<PageView layout={notFound} {...common} />), noindex: true }))

  // Médias : copiés depuis le dossier d'envoi de l'admin
  const staticDir = MEDIA_DIR
  for (const url of mediaFiles) {
    const name = decodeURIComponent(url.slice(MEDIA_PREFIX.length).split('?')[0])
    if (name.includes('/') || name.includes('\\') || name.startsWith('.')) continue
    try {
      add(`media/${name}`, await readFile(path.join(staticDir, name)))
    } catch {
      payload.logger.warn(`Publication : média introuvable sur le disque (${name}), ignoré.`)
    }
  }

  // Référencement
  if (siteUrl) {
    const urls = pages.docs
      .map((p) => `  <url><loc>${esc(siteUrl + base + pageUrl(p.slug))}</loc><lastmod>${String(p.updatedAt).slice(0, 10)}</lastmod></url>`)
      .join('\n')
    add('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
  }
  add('robots.txt', `User-agent: *\nAllow: /\n${siteUrl ? `\nSitemap: ${siteUrl + base}/sitemap.xml\n` : ''}`)
  add('.nojekyll', '')

  return { files, pageCount: pages.docs.length, mediaCount: mediaFiles.size }
}
