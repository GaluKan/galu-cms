// Vérifie que le serveur préparé (apps/desktop/server) démarre vraiment sur cette machine
// avant de fabriquer l'installateur. Empêche de publier une version qui ne s'ouvre pas.

import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const desktop = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const serverDir = path.join(desktop, 'server')
const data = await mkdtemp(path.join(os.tmpdir(), 'galu-smoke-'))
const port = 3299
const base = `http://127.0.0.1:${port}`

const child = spawn(process.execPath, [path.join(serverDir, 'apps', 'admin', 'server.js')], {
  cwd: serverDir,
  env: {
    ...process.env,
    NODE_ENV: 'production',
    HOSTNAME: '127.0.0.1',
    PORT: String(port),
    DATABASE_URL: `file:${path.join(data, 'galu.db').replace(/\\/g, '/')}`,
    MEDIA_DIR: path.join(data, 'medias'),
    PAYLOAD_SECRET: 'test-de-demarrage',
  },
  stdio: ['ignore', 'pipe', 'pipe'],
})
let output = ''
child.stdout.on('data', (d) => (output += d))
child.stderr.on('data', (d) => (output += d))

const check = async (p) => {
  const res = await fetch(base + p, { redirect: 'manual' })
  return res.status
}

let ok = false
const started = Date.now()
while (Date.now() - started < 120_000) {
  try {
    const api = await check('/api/users/me')
    const admin = await check('/admin')
    if (api < 500 && admin < 500) {
      console.log(`Serveur OK : /api/users/me → ${api}, /admin → ${admin}`)
      ok = true
      break
    }
  } catch {
    /* pas encore prêt */
  }
  await new Promise((r) => setTimeout(r, 1000))
}

child.kill()
await rm(data, { recursive: true, force: true }).catch(() => undefined)
if (!ok) {
  console.error('Le serveur ne démarre pas correctement. Dernières lignes :\n' + output.slice(-4000))
  process.exit(1)
}
