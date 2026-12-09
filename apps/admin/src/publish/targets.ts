import { Client as FtpClient } from 'basic-ftp'
import { zipSync } from 'fflate'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import SftpClient from 'ssh2-sftp-client'

import type { SiteFile } from './export'

/** Résultat d'un envoi : adresse où voir le site, si connue. */
export type PublishResult = { url?: string; detail?: string }

// Adresses des API, remplaçables pour les tests.
const GITHUB_API = process.env.GALU_GITHUB_API || 'https://api.github.com'
const NETLIFY_API = process.env.GALU_NETLIFY_API || 'https://api.netlify.com/api/v1'
const VERCEL_API = process.env.GALU_VERCEL_API || 'https://api.vercel.com'

export const toZip = (files: SiteFile[]) =>
  Buffer.from(zipSync(Object.fromEntries(files.map((f) => [f.path, new Uint8Array(f.data)])), { level: 6 }))

const need = (value: unknown, label: string): string => {
  if (typeof value !== 'string' || value.trim() === '') throw new Error(`Réglage manquant dans Publication : ${label}.`)
  return value.trim()
}

/** Message d'erreur d'API lisible, sans jamais répéter le jeton. */
const apiError = async (service: string, res: Response) => {
  let msg = ''
  try {
    const body = (await res.json()) as { message?: string; error?: { message?: string } | string }
    msg = body.message || (typeof body.error === 'string' ? body.error : body.error?.message) || ''
  } catch {
    /* corps non JSON */
  }
  const hint =
    res.status === 401 || res.status === 403
      ? ' Vérifie le jeton et ses droits.'
      : res.status === 404
        ? ' Vérifie le nom du compte, du dépôt ou du site.'
        : ''
  return new Error(`${service} a refusé l’envoi (HTTP ${res.status}${msg ? ` : ${msg}` : ''}).${hint}`)
}

/** Exécute des tâches en parallèle, par petits groupes. */
const pool = async <T, R>(items: T[], size: number, fn: (item: T) => Promise<R>) => {
  const out: R[] = new Array(items.length)
  let i = 0
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) {
        const n = i++
        out[n] = await fn(items[n])
      }
    }),
  )
  return out
}

// ---------- GitHub Pages ----------
export async function publishGitHub(files: SiteFile[], cfg: { owner?: unknown; repo?: unknown; branch?: unknown; token: string }) {
  const owner = need(cfg.owner, 'compte GitHub')
  const repo = need(cfg.repo, 'dépôt GitHub')
  const branch = (typeof cfg.branch === 'string' && cfg.branch.trim()) || 'gh-pages'
  const token = need(cfg.token, 'jeton GitHub')
  const api = `${GITHUB_API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`
  const gh = (p: string, init: RequestInit = {}) =>
    fetch(api + p, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
        'User-Agent': 'Galu-CMS',
      },
    })

  const repoRes = await gh('')
  if (!repoRes.ok) throw await apiError('GitHub', repoRes)

  const refRes = await gh(`/git/ref/heads/${encodeURIComponent(branch)}`)
  let parent: string | undefined = refRes.ok ? ((await refRes.json()) as { object: { sha: string } }).object.sha : undefined

  const createBlob = (f: SiteFile) =>
    gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content: f.data.toString('base64'), encoding: 'base64' }) })

  // Un dépôt vide refuse l'API Git : on y crée d'abord un premier fichier.
  const first = await createBlob(files[0])
  if (first.status === 409) {
    const init = await gh('/contents/.nojekyll', {
      method: 'PUT',
      body: JSON.stringify({ message: 'Initialisation par Galu CMS', content: '', branch }),
    })
    if (!init.ok) throw await apiError('GitHub', init)
    const again = await gh(`/git/ref/heads/${encodeURIComponent(branch)}`)
    if (again.ok) parent = ((await again.json()) as { object: { sha: string } }).object.sha
  } else if (!first.ok) {
    throw await apiError('GitHub', first)
  }

  const shas = await pool(files, 6, async (f) => {
    const res = await createBlob(f)
    if (!res.ok) throw await apiError('GitHub', res)
    return ((await res.json()) as { sha: string }).sha
  })

  const treeRes = await gh('/git/trees', {
    method: 'POST',
    body: JSON.stringify({ tree: files.map((f, i) => ({ path: f.path, mode: '100644', type: 'blob', sha: shas[i] })) }),
  })
  if (!treeRes.ok) throw await apiError('GitHub', treeRes)
  const tree = ((await treeRes.json()) as { sha: string }).sha

  const commitRes = await gh('/git/commits', {
    method: 'POST',
    body: JSON.stringify({
      message: `Publication du site (${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })})`,
      tree,
      parents: parent ? [parent] : [],
    }),
  })
  if (!commitRes.ok) throw await apiError('GitHub', commitRes)
  const commit = ((await commitRes.json()) as { sha: string }).sha

  const refUpdate = parent
    ? await gh(`/git/refs/heads/${encodeURIComponent(branch)}`, { method: 'PATCH', body: JSON.stringify({ sha: commit, force: true }) })
    : await gh('/git/refs', { method: 'POST', body: JSON.stringify({ ref: `refs/heads/${branch}`, sha: commit }) })
  if (!refUpdate.ok) throw await apiError('GitHub', refUpdate)

  // Active GitHub Pages sur cette branche (sans erreur si c'est déjà fait).
  let url: string | undefined
  const pagesRes = await gh('/pages')
  if (pagesRes.ok) {
    url = ((await pagesRes.json()) as { html_url?: string }).html_url
  } else {
    const enable = await gh('/pages', { method: 'POST', body: JSON.stringify({ source: { branch, path: '/' } }) })
    if (enable.ok) url = ((await enable.json()) as { html_url?: string }).html_url
  }
  return {
    url: url || `https://${owner.toLowerCase()}.github.io/${repo}/`,
    detail: url ? undefined : 'Si le site ne s’affiche pas : dépôt → Settings → Pages → choisis la branche ' + branch + '.',
  } satisfies PublishResult
}

// ---------- Netlify ----------
export async function publishNetlify(files: SiteFile[], cfg: { siteId?: unknown; token: string }) {
  const siteId = need(cfg.siteId, 'Site ID Netlify')
  const token = need(cfg.token, 'jeton Netlify')
  const res = await fetch(`${NETLIFY_API}/sites/${encodeURIComponent(siteId)}/deploys`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/zip', 'User-Agent': 'Galu-CMS' },
    body: new Uint8Array(toZip(files)),
  })
  if (!res.ok) throw await apiError('Netlify', res)
  const body = (await res.json()) as { ssl_url?: string; url?: string; deploy_ssl_url?: string }
  return { url: body.ssl_url || body.url || body.deploy_ssl_url } satisfies PublishResult
}

// ---------- Vercel ----------
export async function publishVercel(files: SiteFile[], cfg: { project?: unknown; teamId?: unknown; token: string }) {
  const project = need(cfg.project, 'nom du projet Vercel').toLowerCase()
  const token = need(cfg.token, 'jeton Vercel')
  const team = typeof cfg.teamId === 'string' && cfg.teamId.trim() ? `?teamId=${encodeURIComponent(cfg.teamId.trim())}` : ''
  const res = await fetch(`${VERCEL_API}/v13/deployments${team}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'Galu-CMS' },
    body: JSON.stringify({
      name: project,
      target: 'production',
      projectSettings: { framework: null },
      files: files.map((f) => ({ file: f.path, data: f.data.toString('base64'), encoding: 'base64' })),
    }),
  })
  if (!res.ok) throw await apiError('Vercel', res)
  const body = (await res.json()) as { url?: string; alias?: string[] }
  const host = body.alias?.[0] || body.url
  return { url: host ? `https://${host}` : undefined } satisfies PublishResult
}

// ---------- FTP / SFTP ----------
const writeTemp = async (files: SiteFile[]) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'galu-site-'))
  for (const f of files) {
    const target = path.join(dir, f.path)
    if (!target.startsWith(dir + path.sep)) continue
    await mkdir(path.dirname(target), { recursive: true })
    await writeFile(target, f.data)
  }
  return dir
}

type ServerCfg = { host?: unknown; port?: unknown; user?: unknown; remoteDir?: unknown; secure?: unknown; password: string }

const remoteDirOf = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '/')

export async function publishFtp(files: SiteFile[], cfg: ServerCfg) {
  const host = need(cfg.host, 'serveur FTP')
  const user = need(cfg.user, 'identifiant FTP')
  const dir = await writeTemp(files)
  const client = new FtpClient(60_000)
  try {
    await client.access({
      host,
      port: typeof cfg.port === 'number' ? cfg.port : 21,
      user,
      password: cfg.password,
      secure: cfg.secure !== false,
    })
    await client.ensureDir(remoteDirOf(cfg.remoteDir))
    await client.uploadFromDir(dir)
  } catch (e) {
    throw new Error(`FTP : ${(e as Error).message}`)
  } finally {
    client.close()
    await rm(dir, { recursive: true, force: true })
  }
  return {} satisfies PublishResult
}

export async function publishSftp(files: SiteFile[], cfg: ServerCfg) {
  const host = need(cfg.host, 'serveur SFTP')
  const user = need(cfg.user, 'identifiant SFTP')
  const dir = await writeTemp(files)
  const sftp = new SftpClient()
  try {
    await sftp.connect({
      host,
      port: typeof cfg.port === 'number' ? cfg.port : 22,
      username: user,
      password: cfg.password,
      readyTimeout: 30_000,
    })
    const remote = remoteDirOf(cfg.remoteDir)
    await sftp.mkdir(remote, true).catch(() => undefined)
    await sftp.uploadDir(dir, remote)
  } catch (e) {
    throw new Error(`SFTP : ${(e as Error).message}`)
  } finally {
    await sftp.end().catch(() => undefined)
    await rm(dir, { recursive: true, force: true })
  }
  return {} satisfies PublishResult
}
