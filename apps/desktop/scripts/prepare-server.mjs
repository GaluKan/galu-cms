// Copie l'administration compilée (Next.js « standalone ») dans apps/desktop/server,
// en remplaçant les liens symboliques de pnpm par de vrais fichiers (indispensable pour l'installateur).
// À lancer après : pnpm --filter @galu-cms/admin build

import { cp, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const desktop = path.resolve(here, '..')
const admin = path.resolve(desktop, '../admin')
const out = path.join(desktop, 'server')

const standalone = path.join(admin, '.next', 'standalone')
try {
  await stat(path.join(standalone, 'apps', 'admin', 'server.js'))
} catch {
  console.error('Administration non compilée. Lance d’abord : pnpm --filter @galu-cms/admin build')
  process.exit(1)
}

await rm(out, { recursive: true, force: true })
await mkdir(out, { recursive: true })
console.log('Copie du serveur…')
await cp(standalone, out, { recursive: true, dereference: true, verbatimSymlinks: false })
await cp(path.join(admin, '.next', 'static'), path.join(out, 'apps', 'admin', '.next', 'static'), { recursive: true })
await cp(path.join(admin, 'public'), path.join(out, 'apps', 'admin', 'public'), { recursive: true })
// Fichiers de développement inutiles dans l'application
await rm(path.join(out, 'apps', 'admin', '.env'), { force: true })
await rm(path.join(out, 'apps', 'admin', 'galu.db'), { force: true })
await rm(path.join(out, 'apps', 'admin', 'media'), { recursive: true, force: true })
// Modules natifs : le traçage de Next.js ne copie que le fichier .node, pas les bibliothèques
// qui l'accompagnent (sous Windows, sharp a besoin des DLL de libvips à côté du .node).
// On recopie donc ces paquets en entier depuis node_modules.
const NATIVE = (name) => name === 'sharp' || name.startsWith('@img/') || name === 'libsql' || name.startsWith('@libsql/')
const repoRoot = path.resolve(desktop, '../..')

/** Trouve tous les paquets (dossiers avec package.json) sous un dossier node_modules, y compris imbriqués. */
async function findPackages(nodeModules, found = [], depth = 0) {
  if (depth > 6) return found
  let entries = []
  try {
    entries = await readdir(nodeModules, { withFileTypes: true })
  } catch {
    return found
  }
  for (const e of entries) {
    if (!e.isDirectory() && !e.isSymbolicLink()) continue
    const dirs = e.name.startsWith('@')
      ? (await readdir(path.join(nodeModules, e.name)).catch(() => [])).map((n) => path.join(nodeModules, e.name, n))
      : [path.join(nodeModules, e.name)]
    for (const dir of dirs) {
      try {
        const pkg = JSON.parse(await readFile(path.join(dir, 'package.json'), 'utf8'))
        found.push({ dir, name: pkg.name, version: pkg.version })
      } catch {
        /* pas un paquet */
      }
      await findPackages(path.join(dir, 'node_modules'), found, depth + 1)
    }
  }
  return found
}

/** Tous les dossiers node_modules du serveur copié (y compris .next/node_modules). */
async function nodeModulesDirs(dir, out = []) {
  for (const e of await readdir(dir, { withFileTypes: true }).catch(() => [])) {
    if (!e.isDirectory()) continue
    const p = path.join(dir, e.name)
    if (e.name === 'node_modules') out.push(p)
    else await nodeModulesDirs(p, out)
  }
  return out
}

const sources = new Map()
for (const p of await findPackages(path.join(repoRoot, 'node_modules'))) {
  if (NATIVE(p.name)) sources.set(`${p.name}@${p.version}`, p.dir)
}
let fixed = 0
for (const nm of await nodeModulesDirs(out)) {
  for (const p of await findPackages(nm)) {
    if (!NATIVE(p.name)) continue
    const src = sources.get(`${p.name}@${p.version}`)
    if (!src) {
      console.warn(`  · source introuvable pour ${p.name}@${p.version}`)
      continue
    }
    await cp(src, p.dir, { recursive: true, dereference: true, force: true })
    fixed++
  }
}
console.log(`Modules natifs complétés : ${fixed}`)
console.log(`Serveur prêt dans ${path.relative(process.cwd(), out) || out}`)
