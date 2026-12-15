// Mises à jour de Galu CMS : vérification au démarrage (avec accord) et à la demande (menu Aide).
// Les nouvelles versions viennent des Releases GitHub du projet (GaluKan/galu-cms).

const { app, dialog } = require('electron')
const { autoUpdater } = require('electron-updater')

let getWindow = () => null
let log = () => {}
let manual = false // vérification lancée depuis le menu : on affiche aussi « déjà à jour » et les erreurs
let busy = false

autoUpdater.autoDownload = false // on demande toujours avant de télécharger
autoUpdater.autoInstallOnAppQuit = true
autoUpdater.allowPrerelease = false

const win = () => {
  const w = getWindow()
  return w && !w.isDestroyed() ? w : undefined
}

const ask = (options) => {
  const w = win()
  return w ? dialog.showMessageBox(w, options) : dialog.showMessageBox(options)
}

/** Mises à jour possibles ici ? (Windows installé, AppImage Linux ; pas en développement ni sur Mac non signé) */
const supported = () =>
  app.isPackaged && (process.platform === 'win32' || (process.platform === 'linux' && Boolean(process.env.APPIMAGE)))

autoUpdater.on('update-available', async (info) => {
  const { response } = await ask({
    type: 'info',
    title: 'Mise à jour disponible',
    message: `Galu CMS ${info.version} est disponible.`,
    detail: `Tu utilises la version ${app.getVersion()}.\nTes sites, pages et médias sont conservés pendant la mise à jour.`,
    buttons: ['Mettre à jour', 'Plus tard'],
    defaultId: 0,
    cancelId: 1,
  })
  if (response === 0) {
    log(`Téléchargement de la version ${info.version}`)
    autoUpdater.downloadUpdate().catch((e) => onError(e))
  } else {
    busy = false
  }
})

autoUpdater.on('update-not-available', () => {
  busy = false
  if (manual) {
    ask({ type: 'info', title: 'Galu CMS est à jour', message: `Tu as déjà la dernière version (${app.getVersion()}).`, buttons: ['OK'] })
  }
})

autoUpdater.on('download-progress', (p) => {
  const w = win()
  if (w) {
    w.setProgressBar(p.percent / 100)
    w.setTitle(`Galu CMS · téléchargement de la mise à jour ${Math.round(p.percent)} %`)
  }
})

autoUpdater.on('update-downloaded', async (info) => {
  busy = false
  const w = win()
  if (w) {
    w.setProgressBar(-1)
    w.setTitle('Galu CMS')
  }
  log(`Version ${info.version} téléchargée`)
  const { response } = await ask({
    type: 'info',
    title: 'Mise à jour prête',
    message: `La version ${info.version} est prête.`,
    detail: 'Galu CMS va se fermer, s’installer et se rouvrir. Pense à enregistrer ce que tu es en train de modifier.',
    buttons: ['Redémarrer maintenant', 'À la prochaine fermeture'],
    defaultId: 0,
    cancelId: 1,
  })
  if (response === 0) {
    app.isQuitting = true
    setImmediate(() => autoUpdater.quitAndInstall(false, true))
  }
})

function onError(e) {
  busy = false
  const w = win()
  if (w) {
    w.setProgressBar(-1)
    w.setTitle('Galu CMS')
  }
  log(`Mise à jour : ${e?.message ?? e}`)
  if (manual) {
    ask({
      type: 'warning',
      title: 'Mise à jour impossible',
      message: 'Impossible de vérifier ou de télécharger la mise à jour.',
      detail: 'Vérifie ta connexion internet, puis réessaie. Tu peux aussi télécharger la dernière version sur github.com/GaluKan/galu-cms/releases.',
      buttons: ['OK'],
    })
  }
}
autoUpdater.on('error', onError)

/** Vérifie s'il existe une nouvelle version. fromMenu = clic sur « Rechercher une mise à jour ». */
function checkForUpdates(fromMenu = false) {
  if (busy) return
  manual = fromMenu
  if (!supported()) {
    if (fromMenu) {
      ask({
        type: 'info',
        title: 'Mise à jour manuelle',
        message: 'La mise à jour automatique n’est pas disponible pour cette version.',
        detail:
          process.platform === 'darwin'
            ? 'Sur Mac, télécharge la dernière version sur github.com/GaluKan/galu-cms/releases.'
            : 'Télécharge la dernière version sur github.com/GaluKan/galu-cms/releases.',
        buttons: ['OK'],
      })
    }
    return
  }
  busy = true
  autoUpdater.checkForUpdates().catch((e) => onError(e))
}

function setupUpdater({ window, logger }) {
  getWindow = window
  log = logger
  autoUpdater.logger = { info: logger, warn: logger, error: logger, debug: () => {} }
  // Vérification discrète quelques secondes après l'ouverture
  setTimeout(() => checkForUpdates(false), 8000)
}

module.exports = { setupUpdater, checkForUpdates }
