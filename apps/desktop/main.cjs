// Galu CMS : application de bureau.
// Lance l'administration en local (sur cet ordinateur) puis l'ouvre dans une fenêtre.
// Données : dossier de l'utilisateur (base SQLite, médias, clé secrète), jamais dans le dossier du programme.

const { app, BrowserWindow, Menu, dialog, session, shell, utilityProcess } = require('electron')
const crypto = require('node:crypto')
const fs = require('node:fs')
const http = require('node:http')
const net = require('node:net')
const path = require('node:path')

const { checkForUpdates, setupUpdater } = require('./updater.cjs')

const PREFERRED_PORT = 3210 // port fixe : la connexion reste mémorisée d'une ouverture à l'autre
let server = null
let mainWindow = null
let splash = null
let baseUrl = ''

if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore()
      mainWindow.focus()
    }
  })
  app.whenReady().then(start)
}

const dataDir = () => path.join(app.getPath('userData'), 'donnees')
const logFile = () => path.join(dataDir(), 'galu-cms.log')
const log = (line) => {
  try {
    fs.appendFileSync(logFile(), `[${new Date().toISOString()}] ${line}\n`)
  } catch {
    /* journal indisponible */
  }
}

/** Clé secrète propre à cet ordinateur, créée au premier lancement. */
function getSecret() {
  const file = path.join(dataDir(), 'cle-secrete.txt')
  if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8').trim()
  const secret = crypto.randomBytes(32).toString('hex')
  fs.writeFileSync(file, secret, { mode: 0o600 })
  return secret
}

function freePort(preferred) {
  return new Promise((resolve) => {
    const tryPort = (port) => {
      const srv = net.createServer()
      srv.once('error', () => (port === 0 ? resolve(0) : tryPort(0)))
      srv.listen(port, '127.0.0.1', () => {
        const { port: p } = srv.address()
        srv.close(() => resolve(p))
      })
    }
    tryPort(preferred)
  })
}

function waitForServer(url, timeoutMs = 90_000) {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    const ping = () => {
      const req = http.get(url, (res) => {
        res.resume()
        if (res.statusCode && res.statusCode < 500) return resolve()
        retry()
      })
      req.on('error', retry)
      req.setTimeout(3000, () => req.destroy())
    }
    const retry = () => {
      if (Date.now() - started > timeoutMs) return reject(new Error('Le serveur local ne répond pas.'))
      setTimeout(ping, 400)
    }
    ping()
  })
}

function serverDir() {
  return app.isPackaged ? path.join(process.resourcesPath, 'server') : path.join(app.getAppPath(), 'server')
}

function createSplash() {
  splash = new BrowserWindow({
    width: 420,
    height: 260,
    frame: false,
    resizable: false,
    show: true,
    backgroundColor: '#111111',
    webPreferences: { sandbox: true },
  })
  splash.loadFile(path.join(app.getAppPath(), 'splash.html'))
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    show: false,
    title: 'Galu CMS',
    backgroundColor: '#ffffff',
    icon: path.join(app.getAppPath(), 'build', 'icon.png'),
    webPreferences: { sandbox: true, contextIsolation: true },
  })

  // Les liens externes (site publié, aide…) s'ouvrent dans le navigateur habituel.
  const isInternal = (url) => url.startsWith(baseUrl)
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (!isInternal(url) && /^https?:/.test(url)) shell.openExternal(url)
    return { action: isInternal(url) ? 'allow' : 'deny' }
  })
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isInternal(url)) {
      event.preventDefault()
      if (/^(https?:|mailto:|tel:)/.test(url)) shell.openExternal(url)
    }
  })

  mainWindow.once('ready-to-show', () => {
    if (splash && !splash.isDestroyed()) splash.close()
    mainWindow.show()
  })
  // Test automatique (développeurs) : GALU_SMOKE_TEST=capture.png enregistre une capture puis quitte.
  if (process.env.GALU_SMOKE_TEST) {
    mainWindow.webContents.once('did-finish-load', () =>
      setTimeout(async () => {
        const img = await mainWindow.webContents.capturePage()
        fs.writeFileSync(process.env.GALU_SMOKE_TEST, img.toPNG())
        log(`Capture de test : ${mainWindow.webContents.getURL()}`)
        app.quit()
      }, 4000),
    )
  }
  mainWindow.on('closed', () => (mainWindow = null))
  mainWindow.loadURL(`${baseUrl}/admin`)
}

function buildMenu() {
  const template = [
    {
      label: 'Galu CMS',
      submenu: [
        { label: 'Ouvrir le dossier des données', click: () => shell.openPath(dataDir()) },
        { label: 'Ouvrir dans le navigateur', click: () => shell.openExternal(`${baseUrl}/admin`) },
        { type: 'separator' },
        { role: 'reload', label: 'Recharger' },
        { role: 'toggleDevTools', label: 'Outils de développement' },
        { type: 'separator' },
        { role: 'quit', label: 'Quitter' },
      ],
    },
    {
      label: 'Édition',
      submenu: [
        { role: 'undo', label: 'Annuler' },
        { role: 'redo', label: 'Rétablir' },
        { type: 'separator' },
        { role: 'cut', label: 'Couper' },
        { role: 'copy', label: 'Copier' },
        { role: 'paste', label: 'Coller' },
        { role: 'selectAll', label: 'Tout sélectionner' },
      ],
    },
    {
      label: 'Affichage',
      submenu: [
        { role: 'zoomIn', label: 'Zoom avant' },
        { role: 'zoomOut', label: 'Zoom arrière' },
        { role: 'resetZoom', label: 'Taille réelle' },
        { role: 'togglefullscreen', label: 'Plein écran' },
      ],
    },
    {
      label: 'Aide',
      submenu: [
        { label: 'Site du projet (GitHub)', click: () => shell.openExternal('https://github.com/GaluKan/galu-cms') },
        { label: 'Rechercher une mise à jour…', click: () => checkForUpdates(true) },
        { type: 'separator' },
        { label: 'Journal de démarrage', click: () => shell.openPath(logFile()) },
        { label: `Version ${app.getVersion()}`, enabled: false },
      ],
    },
  ]
  Menu.setApplicationMenu(Menu.buildFromTemplate(template))
}

async function start() {
  // Galu CMS est en français d'abord (chacun peut passer en anglais dans son compte).
  session.defaultSession.setUserAgent(session.defaultSession.getUserAgent(), 'fr-FR,fr,en')
  fs.mkdirSync(path.join(dataDir(), 'medias'), { recursive: true })
  createSplash()

  const port = await freePort(PREFERRED_PORT)
  baseUrl = `http://127.0.0.1:${port}`
  const db = path.join(dataDir(), 'galu.db').replace(/\\/g, '/')
  const dir = serverDir()
  const entry = path.join(dir, 'apps', 'admin', 'server.js')
  log(`Démarrage : ${entry} sur ${baseUrl}`)

  server = utilityProcess.fork(entry, [], {
    cwd: dir,
    stdio: 'pipe',
    serviceName: 'Galu CMS',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      NEXT_TELEMETRY_DISABLED: '1',
      HOSTNAME: '127.0.0.1',
      PORT: String(port),
      DATABASE_URL: `file:${db}`,
      MEDIA_DIR: path.join(dataDir(), 'medias'),
      PAYLOAD_SECRET: getSecret(),
      GALU_DESKTOP: '1',
    },
  })
  server.stdout?.on('data', (d) => log(String(d).trimEnd()))
  server.stderr?.on('data', (d) => log(String(d).trimEnd()))
  server.on('exit', (code) => {
    log(`Serveur arrêté (code ${code})`)
    if (!app.isQuitting) {
      dialog.showErrorBox(
        'Galu CMS s’est arrêté',
        `Le serveur local s’est arrêté de façon inattendue (code ${code}).\nLe détail est dans le journal :\n${logFile()}`,
      )
      app.quit()
    }
  })

  try {
    await waitForServer(`${baseUrl}/api/users/me`)
  } catch (e) {
    log(String(e))
    dialog.showErrorBox('Galu CMS ne démarre pas', `${e.message}\nLe détail est dans le journal :\n${logFile()}`)
    app.quit()
    return
  }

  buildMenu()
  createMainWindow()
  if (!process.env.GALU_SMOKE_TEST) setupUpdater({ window: () => mainWindow, logger: log })
}

app.on('before-quit', () => {
  app.isQuitting = true
  if (server) server.kill()
})
app.on('window-all-closed', () => app.quit())
