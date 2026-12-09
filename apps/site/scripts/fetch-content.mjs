// Récupère le contenu publié depuis l'administration Galu CMS
// et copie les médias en local, pour un site 100 % statique.
//
// Variables : GALU_ADMIN_URL (défaut http://localhost:3000), SITE_BASE (ex. /mon-site pour GitHub Pages)

import { createWriteStream } from 'node:fs'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const admin = (process.env.GALU_ADMIN_URL || 'http://localhost:3000').replace(/\/$/, '')
const base = (process.env.SITE_BASE || '').replace(/\/$/, '')
const mediaDir = path.join(root, 'public', 'media')
const MEDIA_PREFIX = '/api/media/file/'

const getJSON = async (p) => {
  const res = await fetch(admin + p)
  if (!res.ok) throw new Error(`${p} → HTTP ${res.status}. L'administration est-elle lancée sur ${admin} ?`)
  return res.json()
}

console.log(`Galu CMS · récupération du contenu depuis ${admin}`)

const [pages, theme, settings, header, footer] = await Promise.all([
  getJSON('/api/pages?where[_status][equals]=published&depth=2&limit=1000'),
  getJSON('/api/globals/theme?depth=0'),
  getJSON('/api/globals/site-settings?depth=1'),
  getJSON('/api/globals/header?depth=0'),
  getJSON('/api/globals/footer?depth=0'),
])

// Tous les fichiers médias référencés, tailles d'image comprises.
const files = new Set()
const walk = (v) => {
  if (Array.isArray(v)) return v.forEach(walk)
  if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      if (k === 'url' && typeof x === 'string' && x.startsWith(MEDIA_PREFIX)) files.add(x)
      else walk(x)
    }
  }
}
walk([pages.docs, settings])

await rm(mediaDir, { recursive: true, force: true })
await mkdir(mediaDir, { recursive: true })

const mediaMap = {}
for (const url of files) {
  const name = decodeURIComponent(url.slice(MEDIA_PREFIX.length).split('?')[0])
  if (!/^[\w.@() -]+$/.test(name)) {
    console.warn(`  · ignoré (nom de fichier inattendu) : ${name}`)
    continue
  }
  const res = await fetch(admin + url)
  if (!res.ok || !res.body) {
    console.warn(`  · média introuvable : ${url}`)
    continue
  }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(path.join(mediaDir, name)))
  mediaMap[url] = `${base}/media/${encodeURIComponent(name)}`
}

await mkdir(path.join(root, 'src', 'data'), { recursive: true })
await writeFile(
  path.join(root, 'src', 'data', 'content.json'),
  JSON.stringify({ fetchedAt: new Date().toISOString(), pages: pages.docs, theme, settings, header, footer, mediaMap }, null, 2),
)

console.log(`  · ${pages.docs.length} page(s) publiée(s), ${Object.keys(mediaMap).length} média(s) copié(s)`)
