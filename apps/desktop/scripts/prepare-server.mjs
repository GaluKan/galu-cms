// Copie l'administration compilée (Next.js « standalone ») dans apps/desktop/server,
// en remplaçant les liens symboliques de pnpm par de vrais fichiers (indispensable pour l'installateur).
// À lancer après : pnpm --filter @galu-cms/admin build

import { cp, mkdir, rm, stat } from 'node:fs/promises'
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
console.log(`Serveur prêt dans ${path.relative(process.cwd(), out) || out}`)
