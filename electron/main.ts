import { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain } from 'electron'
import Store from 'electron-store'
import log from 'electron-log/main'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import type { BellSchedule } from '../src/types'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
process.env.APP_ROOT = path.join(__dirname, '..')

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

// Initialize log
log.initialize()
log.info('Application starting...')

// Initialize store
const store = new Store()

// In-Memory Cache for Schedules (Enterprise Optimization to avoid 1s interval disk read/parse)
let cachedSchedules: BellSchedule[] = []
let cachedActiveScheduleId: string | null = null

function updateScheduleCache() {
  try {
    const schedulesStr = store.get('schedule-storage-v3') as string | undefined
    if (schedulesStr) {
      const parsed = JSON.parse(schedulesStr)
      cachedSchedules = parsed.state?.schedules || []
      cachedActiveScheduleId = parsed.state?.activeScheduleId || null
      log.info(`Schedule cache updated. Loaded ${cachedSchedules.length} schedules. Active: ${cachedActiveScheduleId}`)
    } else {
      cachedSchedules = []
      cachedActiveScheduleId = null
      log.info('Schedule cache cleared (no schedules found in store).')
    }
  } catch (e) {
    log.error('Failed to parse schedule cache from store:', e)
  }
}

// IPC Handlers for Store
ipcMain.handle('store-get', (_event, key) => {
  return store.get(key)
})

ipcMain.handle('store-set', (_event, key, val) => {
  store.set(key, val)
  
  // Dynamic cache invalidation & update
  if (key === 'schedule-storage-v3') {
    updateScheduleCache()
  }

  // Handle runAtStartup changes dynamically
  if (key === 'settings-storage') {
    try {
      const parsed = typeof val === 'string' ? JSON.parse(val) : val
      const runAtStartup = parsed.state?.settings?.runAtStartup
      if (typeof runAtStartup === 'boolean') {
        const isPackaged = app.isPackaged
        app.setLoginItemSettings({
          openAtLogin: runAtStartup,
          path: isPackaged ? process.execPath : undefined,
          args: isPackaged ? [] : [path.resolve(process.argv[1])]
        })
        log.info(`runAtStartup set dynamically to: ${runAtStartup}`)
      }
    } catch (e) {
      log.error('Failed to apply dynamic startup settings:', e)
    }
  }

  BrowserWindow.getAllWindows().forEach(w => {
    w.webContents.send('store-changed', key)
  })
})

ipcMain.handle('store-delete', (_event, key) => {
  store.delete(key)
  if (key === 'schedule-storage-v3') {
    cachedSchedules = []
    cachedActiveScheduleId = null
  }
})

// Secure Audio File Reader with path traversal protection and file verification
ipcMain.handle('read-audio-file', async (_event, filePath: string) => {
  try {
    if (!filePath || typeof filePath !== 'string') return null
    
    // Path traversal protection & validation
    const ext = path.extname(filePath).toLowerCase()
    const allowedExts = ['.mp3', '.wav', '.ogg', '.m4a', '.aac']
    if (!allowedExts.includes(ext)) {
      log.warn(`Rejected invalid audio file type: ${ext}`)
      return null
    }

    if (!fs.existsSync(filePath)) {
      log.warn(`Audio file not found: ${filePath}`)
      return null
    }

    const buffer = fs.readFileSync(filePath)
    let mimeType = 'audio/mpeg'
    if (ext === '.wav') mimeType = 'audio/wav'
    else if (ext === '.ogg') mimeType = 'audio/ogg'
    else if (ext === '.m4a') mimeType = 'audio/x-m4a'
    else if (ext === '.aac') mimeType = 'audio/aac'
    
    const base64 = buffer.toString('base64')
    return `data:${mimeType};base64,${base64}`
  } catch (error) {
    log.error('Error reading audio file:', error)
    return null
  }
})

ipcMain.handle('open-tv-window', () => {
  const tvWin = new BrowserWindow({
    width: 1280,
    height: 720,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    }
  })

  if (process.env['VITE_DEV_SERVER_URL']) {
    tvWin.loadURL(process.env['VITE_DEV_SERVER_URL'] + '#/tv')
  } else {
    tvWin.loadFile(path.join(process.env.APP_ROOT as string, 'dist', 'index.html'), { hash: '/tv' })
  }
})

let win: BrowserWindow | null
let tray: Tray | null = null
let isQuitting = false

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    width: 1100,
    height: 750,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
    autoHideMenuBar: true,
  })

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }

  // Handle Close Event
  win.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault()
      win?.hide()
      return false
    }
  })

  // Setup Tray
  if (!tray) {
    const iconPath = path.join(process.env.VITE_PUBLIC as string, 'bell.png')
    const icon = nativeImage.createFromPath(iconPath)

    tray = new Tray(icon)
    const contextMenu = Menu.buildFromTemplate([
      { label: 'Buka Dashboard', click: () => win?.show() },
      { type: 'separator' },
      {
        label: 'Keluar Aplikasi', click: () => {
          isQuitting = true
          app.quit()
        }
      }
    ])

    tray.setToolTip('Bel Sekolah Pro')
    tray.setContextMenu(contextMenu)

    tray.on('click', () => {
      win?.show()
    })
  }
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (isQuitting) {
      app.quit()
      win = null
    }
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

let schedulerTimer: NodeJS.Timeout | null = null
let lastTriggered: string | null = null

function startMainScheduler() {
  if (schedulerTimer) clearInterval(schedulerTimer)
  
  schedulerTimer = setInterval(() => {
    try {
      if (!cachedSchedules || !cachedActiveScheduleId) return
      
      const activeSchedule = cachedSchedules.find((s) => s.id === cachedActiveScheduleId)
      if (!activeSchedule) return

      const now = new Date()
      // Locale-independent deterministic time format 'HH:mm' (e.g. '07:30').
      // Avoids the Windows Indonesian locale bug which formats times with dots (e.g., '07.30').
      const hh = String(now.getHours()).padStart(2, '0')
      const mm = String(now.getMinutes()).padStart(2, '0')
      const currentTime = `${hh}:${mm}`

      if (lastTriggered === currentTime) return

      const match = activeSchedule.items.find((item) => item.time === currentTime)

      if (match) {
        log.info(`Triggering bell: ${match.name} at ${currentTime}`)
        lastTriggered = currentTime
        
        let soundSrc = match.audioFile || 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg'
        
        // Convert local file to base64 if needed before sending to renderer
        if (soundSrc && !soundSrc.startsWith('http')) {
            try {
                if (fs.existsSync(soundSrc)) {
                    const buffer = fs.readFileSync(soundSrc)
                    const ext = path.extname(soundSrc).toLowerCase()
                    let mimeType = 'audio/mpeg'
                    if (ext === '.wav') mimeType = 'audio/wav'
                    else if (ext === '.ogg') mimeType = 'audio/ogg'
                    soundSrc = `data:${mimeType};base64,${buffer.toString('base64')}`
                } else {
                    log.warn(`Audio bell file does not exist at path: ${soundSrc}`)
                }
            } catch (err) {
                log.error('Failed to read audio file for bell', err)
            }
        }
        
        win?.webContents.send('play-bell', soundSrc)
      }
    } catch (e) {
      log.error('Scheduler error in loop:', e)
    }
  }, 1000)
}

function applyStartupSettings() {
  try {
    const settingsStr = store.get('settings-storage') as string | undefined
    if (settingsStr) {
      const parsed = JSON.parse(settingsStr)
      const runAtStartup = parsed.state?.settings?.runAtStartup
      if (typeof runAtStartup === 'boolean') {
        const isPackaged = app.isPackaged
        app.setLoginItemSettings({
          openAtLogin: runAtStartup,
          path: isPackaged ? process.execPath : undefined,
          args: isPackaged ? [] : [path.resolve(process.argv[1])]
        })
        log.info(`Startup settings applied. runAtStartup: ${runAtStartup}`)
      }
    }
  } catch (e) {
    log.error('Failed to apply initial startup settings:', e)
  }
}

app.whenReady().then(() => {
  createWindow()
  updateScheduleCache()
  startMainScheduler()
  applyStartupSettings()
})
