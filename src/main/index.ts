import { app, BrowserWindow, shell, Menu, Tray, nativeImage } from 'electron'
import path from 'path'
import { hidManager } from './hid/HidManager'
import { setupIpcHandlers } from './ipc/ipcMain'
import { profileWatcher } from './profiles/ProfileWatcher'
import { getConfigDir } from './utils/configDir'
import logger from './utils/logger'

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

function createWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0f1117',
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#0f1117',
      symbolColor: '#ffffff',
      height: 36,
    },
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    show: false,
    icon: path.join(__dirname, '../../resources/icon.png'),
  })

  win.once('ready-to-show', () => {
    win.show()
  })

  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (isDev) {
    win.loadURL(process.env.VITE_DEV_SERVER_URL ?? 'http://localhost:5173')
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, '../renderer/index.html'))
  }

  Menu.setApplicationMenu(null)

  return win
}

function createTray(): void {
  const iconPath = path.join(__dirname, '../../resources/tray-icon.png')
  const icon = nativeImage.createFromPath(iconPath)
  tray = new Tray(icon.resize({ width: 22, height: 22 }))

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show G304 Manager',
      click: () => {
        mainWindow?.show()
        mainWindow?.focus()
      },
    },
    { type: 'separator' },
    { label: 'Quit', click: () => app.quit() },
  ])

  tray.setContextMenu(contextMenu)
  tray.setToolTip('G304 Manager')
  tray.on('click', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow?.show()
      mainWindow?.focus()
    }
  })
}

app.whenReady().then(async () => {
  logger.info('G304 Manager starting up')
  getConfigDir()

  mainWindow = createWindow()
  setupIpcHandlers(mainWindow)

  try {
    await hidManager.initialize()
  } catch (err) {
    logger.warn('HID manager initialization warning:', err)
  }

  profileWatcher.start()

  try {
    createTray()
  } catch (err) {
    logger.warn('Tray icon failed to load:', err)
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      mainWindow = createWindow()
      setupIpcHandlers(mainWindow)
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('before-quit', async () => {
  profileWatcher.stop()
  await hidManager.destroy()
  tray?.destroy()
})

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception:', err)
})
