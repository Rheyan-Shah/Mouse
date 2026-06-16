import { ipcMain, BrowserWindow } from 'electron'
import { deviceHandlers } from './handlers/deviceHandlers'
import { dpiHandlers } from './handlers/dpiHandlers'
import { pollingHandlers } from './handlers/pollingHandlers'
import { buttonHandlers } from './handlers/buttonHandlers'
import { macroHandlers } from './handlers/macroHandlers'
import { profileHandlers } from './handlers/profileHandlers'
import { debugHandlers } from './handlers/debugHandlers'
import { permissionHandlers } from './handlers/permissionHandlers'
import { hidManager } from '../hid/HidManager'
import { packetLogger } from '../debug/PacketLogger'
import { IpcChannel } from '../../shared/types/ipc'
import logger from '../utils/logger'

type HandlerMap = Record<string, (arg: any) => any>

function registerHandlers(handlers: HandlerMap): void {
  for (const [channel, handler] of Object.entries(handlers)) {
    ipcMain.handle(channel, async (_event, arg) => {
      try {
        return { success: true, data: await handler(arg) }
      } catch (err) {
        logger.error(`IPC handler error [${channel}]:`, err)
        return { success: false, error: (err as Error).message }
      }
    })
  }
}

export function setupIpcHandlers(mainWindow: BrowserWindow): void {
  registerHandlers(deviceHandlers as HandlerMap)
  registerHandlers(dpiHandlers as HandlerMap)
  registerHandlers(pollingHandlers as HandlerMap)
  registerHandlers(buttonHandlers as HandlerMap)
  registerHandlers(macroHandlers as HandlerMap)
  registerHandlers(profileHandlers as HandlerMap)
  registerHandlers(debugHandlers as HandlerMap)
  registerHandlers(permissionHandlers as HandlerMap)

  hidManager.on('deviceConnected', (info) => {
    mainWindow.webContents.send(IpcChannel.DeviceConnected, info)
  })

  hidManager.on('deviceDisconnected', (info) => {
    mainWindow.webContents.send(IpcChannel.DeviceDisconnected, info)
  })

  hidManager.on('batteryUpdate', (info) => {
    mainWindow.webContents.send(IpcChannel.DeviceBatteryUpdate, info)
  })

  hidManager.on('deviceError', (message) => {
    mainWindow.webContents.send(IpcChannel.DeviceError, message)
  })

  packetLogger.onPacket((packet) => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IpcChannel.DebugPacketLogged, packet)
    }
  })
}
