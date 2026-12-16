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
import { getGoogleReviews } from '../google/reviews'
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
  /**
   * « online » : liens propres (../tarifs/) pour un hébergeur.
   * « file » : liens vers les fichiers (../tarifs/index.html) pour ouvrir le site
   * directement depuis le dossier décompressé, sans serveur (export ZIP).
   */
  linkStyle?: 'online' | 'file'
  /** Aperçu dans l'admin : dernière version de chaque page, brouillons compris. */
  drafts?: boolean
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

/**
 * Rend les liens internes relatifs à la page (« / » → « ../ » ou « ../index.html »…),
 * pour que le site marche partout : à la racine d'un domaine, dans un sous-dossier
 * (GitHub Pages d'un dépôt) ou ouvert directement depuis le disque.
 */
const relativeLinks = (html: string, depth: number, style: 'online' | 'file') => {
  const up = '../'.repeat(depth)
  const fix = (target: string) => {
    const m = target.match(/^([^?#]*)([?#].*)?$/)
    const pathPart = (m?.[1] ?? '').replace(/^\/+/, '')
    const rest = m?.[2] ?? ''
    // Fichier (média, sitemap…) : on garde le chemin tel quel
    if (/\.[a-z0-9]{2,5}$/i.test(pathPart)) return up + pathPart + rest
    const dir = pathPart ? pathPart.replace(/\/?$/, '/') : ''
    if (style === 'file') return up + dir + 'index.html' + rest
    return (up + dir || './') + rest
  }
  return html
    .replace(/(\s(?:href|src))="\/(?!\/)([^"]*)"/g, (_, attr, t) => `${attr}="${fix('/' + t)}"`)
    .replace(/url\((&quot;|")\/(?!\/)(.*?)\1\)/g, (_, q, t) => `url(${q}${fix('/' + t)}${q})`)
}

export async function exportSite(payload: Payload, opts: ExportOptions = {}) {
  const base = (opts.basePath || '').replace(/\/$/, '')
  const linkStyle = opts.linkStyle ?? 'online'
  const siteUrl = (opts.siteUrl || '').replace(/\/$/, '')

  const [pages, theme, settings, header, footer] = await Promise.all([
    payload.find({
      collection: 'pages',
      ...(opts.drafts ? { draft: true } : { where: { _status: { equals: 'published' } } }),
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
    throw new Error(
      opts.drafts
        ? 'Aucune page pour l’instant : crée une page (adresse « accueil » pour la page d’accueil) ou importe un kit.'
        : 'Aucune page publiée : publie au moins une page (adresse « accueil » pour la page d’accueil).',
    )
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
  // Avis Google : seulement si une page utilise le widget (évite un appel inutile à Google)
  const usesGoogleReviews = JSON.stringify(pages.docs).includes('"blockType":"googleReviews"')
  const googleReviews = usesGoogleReviews ? await getGoogleReviews(payload) : null
  const common = {
    googleReviews,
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
    depth = 0,
    absolute = false,
  }: {
    title: string
    description?: string | null
    canonical?: string
    image?: string
    body: string
    noindex?: boolean
    /** Profondeur du fichier : 0 pour index.html, 1 pour services/index.html */
    depth?: number
    /** Page 404 en ligne : servie à n'importe quelle adresse, donc liens absolus */
    absolute?: boolean
  }) => {
    const html = 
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
`
    return absolute ? withBase(html, base) : relativeLinks(html, depth, linkStyle)
  }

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
        depth: page.slug === 'accueil' ? 0 : 1,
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
  add('404.html', doc({ title: `Page introuvable${siteName ? ` · ${siteName}` : ''}`, body: renderToHtml(<PageView layout={notFound} {...common} />), noindex: true, absolute: linkStyle === 'online' }))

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
