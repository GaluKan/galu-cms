import type { Endpoint, PayloadRequest } from 'payload'

import { exportSite } from './export'
import { decrypt } from './secret'
import { publishFtp, publishGitHub, publishNetlify, publishSftp, publishVercel, toZip, type PublishResult } from './targets'

/**
 * POST /api/publish       → génère le site et l'envoie vers la destination choisie
 * GET  /api/publish/zip   → génère le site et le télécharge en ZIP
 * GET  /api/publish/status → dernière publication (sans aucun identifiant)
 * Ouverts aux administrateurs et aux éditeurs connectés.
 */

let running = false

const canPublish = (req: PayloadRequest) => req.user?.collection === 'users' && ['admin', 'editor'].includes(String(req.user?.role))

const json = (body: unknown, status = 200) => Response.json(body, { status })

type Settings = Record<string, Record<string, unknown> | unknown> & { target?: string; siteUrl?: string; basePath?: string }

const loadSettings = async (req: PayloadRequest) =>
  (await req.payload.findGlobal({ slug: 'publication', overrideAccess: true, depth: 0 })) as unknown as Settings

const group = (s: Settings, k: string) => (s[k] && typeof s[k] === 'object' ? (s[k] as Record<string, unknown>) : {})

const saveStatus = (req: PayloadRequest, status: Record<string, unknown>) =>
  req.payload.updateGlobal({
    slug: 'publication',
    overrideAccess: true,
    data: { status: { ...status, at: new Date().toISOString(), by: String(req.user?.email ?? '') } } as never,
  })

const TARGET_LABEL: Record<string, string> = {
  zip: 'fichier ZIP',
  github: 'GitHub Pages',
  netlify: 'Netlify',
  vercel: 'Vercel',
  ftp: 'FTP',
  sftp: 'SFTP',
}

export const publishEndpoints: Endpoint[] = [
  {
    path: '/publish/status',
    method: 'get',
    handler: async (req) => {
      if (!canPublish(req)) return json({ error: 'Connexion requise.' }, 401)
      const s = await loadSettings(req)
      const target = String(s.target || 'zip')
      return json({ target, targetLabel: TARGET_LABEL[target] ?? target, status: s.status ?? null, running })
    },
  },
  {
    path: '/publish/zip',
    method: 'get',
    handler: async (req) => {
      if (!canPublish(req)) return json({ error: 'Connexion requise.' }, 401)
      const s = await loadSettings(req)
      const { files } = await exportSite(req.payload, { basePath: s.basePath, siteUrl: s.siteUrl, linkStyle: 'file' })
      const zip = toZip(files)
      const day = new Date().toISOString().slice(0, 10)
      return new Response(new Uint8Array(zip), {
        headers: {
          'Content-Type': 'application/zip',
          'Content-Disposition': `attachment; filename="site-${day}.zip"`,
          'Cache-Control': 'no-store',
        },
      })
    },
  },
  {
    path: '/publish',
    method: 'post',
    handler: async (req) => {
      if (!canPublish(req)) return json({ error: 'Connexion requise.' }, 401)
      if (running) return json({ error: 'Une publication est déjà en cours, patiente quelques secondes.' }, 409)
      running = true
      const started = Date.now()
      try {
        const s = await loadSettings(req)
        const target = String(s.target || 'zip')
        if (target === 'zip') {
          return json({ ok: true, download: '/api/publish/zip', message: 'Destination « fichier ZIP » : le téléchargement va commencer.' })
        }
        const { files, pageCount, mediaCount } = await exportSite(req.payload, { basePath: s.basePath, siteUrl: s.siteUrl })

        let result: PublishResult
        switch (target) {
          case 'github': {
            const g = group(s, 'github')
            result = await publishGitHub(files, { ...g, token: decrypt(g.token) })
            break
          }
          case 'netlify': {
            const g = group(s, 'netlify')
            result = await publishNetlify(files, { ...g, token: decrypt(g.token) })
            break
          }
          case 'vercel': {
            const g = group(s, 'vercel')
            result = await publishVercel(files, { ...g, token: decrypt(g.token) })
            break
          }
          case 'ftp':
          case 'sftp': {
            const g = group(s, 'server')
            const cfg = { ...g, password: decrypt(g.password) }
            result = target === 'ftp' ? await publishFtp(files, cfg) : await publishSftp(files, cfg)
            break
          }
          default:
            throw new Error(`Destination inconnue : ${target}`)
        }

        const seconds = Math.max(1, Math.round((Date.now() - started) / 1000))
        const url = result.url || s.siteUrl || ''
        const message = `Site publié sur ${TARGET_LABEL[target]} : ${pageCount} page(s), ${mediaCount} média(s), en ${seconds} s.${result.detail ? ` ${result.detail}` : ''}`
        await saveStatus(req, { result: 'success', message, url })
        req.payload.logger.info(`Publication : ${message}`)
        return json({ ok: true, message, url })
      } catch (e) {
        const message = (e as Error).message || 'Erreur inconnue.'
        req.payload.logger.error(`Publication échouée : ${message}`)
        await saveStatus(req, { result: 'error', message, url: '' }).catch(() => undefined)
        return json({ ok: false, error: message }, 500)
      } finally {
        running = false
      }
    },
  },
]
