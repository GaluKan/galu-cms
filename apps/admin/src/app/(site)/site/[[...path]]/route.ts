import { headers as getHeaders } from 'next/headers.js'
import { getPayload } from 'payload'

import config from '@/payload.config'
import { exportSite, type SiteFile } from '@/publish/export'

/**
 * Aperçu du site complet dans l'application : /site/
 * Le site est généré comme pour la publication (mêmes pages, mêmes liens), brouillons compris,
 * puis servi page par page. Réservé aux utilisateurs connectés.
 */

export const dynamic = 'force-dynamic'

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  txt: 'text/plain; charset=utf-8',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  avif: 'image/avif',
  ico: 'image/x-icon',
}

// Petit cache : une page et ses images sont servies à partir du même export.
let cache: { at: number; files: Map<string, SiteFile> } | null = null

const message = (title: string, text: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="fr"><meta charset="utf-8"><title>${title}</title><body style="font-family:system-ui;max-width:560px;margin:15vh auto;padding:0 20px;color:#222"><h1>${title}</h1><p>${text}</p><p><a href="/admin">Retour à l’administration</a></p></body></html>`,
    { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
  )

// Redirection relative : garde la même adresse (127.0.0.1 ou localhost) et donc la connexion.
const redirect = (location: string) => new Response(null, { status: 302, headers: { Location: location } })

export async function GET(_req: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const payload = await getPayload({ config: await config })
  const { user } = await payload.auth({ headers: await getHeaders() })
  if (!user) return redirect('/admin/login?redirect=%2Fsite%2Findex.html')

  const parts = (await params).path ?? []
  if (parts.length === 0) return redirect('/site/index.html')
  let rel = parts.map(decodeURIComponent).join('/')
  if (rel.includes('..')) return message('Adresse invalide', 'Cette adresse n’existe pas.', 400)
  // /site/services → /site/services/index.html (les liens de l'aperçu pointent vers les fichiers)
  if (!/\.[a-z0-9]{2,5}$/i.test(rel)) return redirect(`/site/${rel.replace(/\/$/, '')}/index.html`)

  try {
    // On régénère à chaque page HTML (pour voir les dernières modifications), et on réutilise l'export pour ses images.
    if (!cache || rel.endsWith('.html') || Date.now() - cache.at > 30_000) {
      const { files } = await exportSite(payload, { linkStyle: 'file', drafts: true })
      cache = { at: Date.now(), files: new Map(files.map((f) => [f.path, f])) }
    }
  } catch (e) {
    return message('Aperçu indisponible', (e as Error).message)
  }

  const file = cache.files.get(rel) ?? (rel.endsWith('.html') ? cache.files.get('404.html') : undefined)
  if (!file) return new Response('Introuvable', { status: 404 })
  const ext = file.path.split('.').pop()?.toLowerCase() ?? ''
  return new Response(new Uint8Array(file.data), {
    status: cache.files.has(rel) ? 200 : 404,
    headers: {
      'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
