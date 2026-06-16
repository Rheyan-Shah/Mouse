import { contextBridge, ipcRenderer } from 'electron'
import { IpcChannel } from '../shared/types/ipc'
import type { DeviceInfo, BatteryInfo } from '../shared/types/device'
import type { PacketEntry } from '../shared/types/debug'

type IpcEventListener<T> = (data: T) => void
type Unsubscribe = () => void

function invoke<T>(channel: string, arg?: unknown): Promise<{ success: boolean; data?: T; error?: string }> {
  return ipcRenderer.invoke(channel, arg)
}

function on<T>(channel: string, listener: IpcEventListener<T>): Unsubscribe {
  const wrapped = (_event: Electron.IpcRendererEvent, data: T) => listener(data)
  ipcRenderer.on(channel, wrapped)
  return () => ipcRenderer.removeListener(channel, wrapped)
}

const api = {
  device: {
    scan: () => invoke(IpcChannel.DeviceScan),
    getInfo: () => invoke<DeviceInfo | null>(IpcChannel.DeviceGetInfo),
    getCapabilities: () => invoke(IpcChannel.DeviceGetCapabilities),
    onConnected: (fn: IpcEventListener<DeviceInfo>) => on(IpcChannel.DeviceConnected, fn),
    onDisconnected: (fn: IpcEventListener<DeviceInfo | null>) => on(IpcChannel.DeviceDisconnected, fn),
    onBatteryUpdate: (fn: IpcEventListener<BatteryInfo>) => on(IpcChannel.DeviceBatteryUpdate, fn),
    onError: (fn: IpcEventListener<string>) => on(IpcChannel.DeviceError, fn),
  },

  dpi: {
    getStages: () => invoke(IpcChannel.DpiGetStages),
    setStage: (args: { stageIndex: number; dpi: number }) => invoke(IpcChannel.DpiSetStage, args),
    setActiveStage: (args: { stageIndex: number }) => invoke(IpcChannel.DpiSetActiveStage, args),
    applyAll: (stages: unknown[]) => invoke(IpcChannel.DpiApplyAll, stages),
  },

  polling: {
    getRate: () => invoke(IpcChannel.PollingGetRate),
    setRate: (args: { rate: number }) => invoke(IpcChannel.PollingSetRate, args),
    getSupported: () => invoke(IpcChannel.PollingGetSupported),
  },

  buttons: {
    getAll: () => invoke(IpcChannel.ButtonsGetAll),
    setAction: (args: unknown) => invoke(IpcChannel.ButtonsSetAction, args),
    resetAll: () => invoke(IpcChannel.ButtonsResetAll),
  },

  macros: {
    list: () => invoke(IpcChannel.MacroList),
    get: (args: { id: string }) => invoke(IpcChannel.MacroGet, args),
    save: (macro: unknown) => invoke(IpcChannel.MacroSave, macro),
    delete: (args: { id: string }) => invoke(IpcChannel.MacroDelete, args),
  },

  profiles: {
    list: () => invoke(IpcChannel.ProfileList),
    get: (args: { id: string }) => invoke(IpcChannel.ProfileGet, args),
    save: (profile: unknown) => invoke(IpcChannel.ProfileSave, profile),
    delete: (args: { id: string }) => invoke(IpcChannel.ProfileDelete, args),
    setActive: (args: { id: string }) => invoke(IpcChannel.ProfileSetActive, args),
    apply: (args: { id: string }) => invoke(IpcChannel.ProfileApply, args),
    export: (args: { id: string }) => invoke(IpcChannel.ProfileExport, args),
    import: (args: { jsonPath: string }) => invoke(IpcChannel.ProfileImport, args),
  },

  debug: {
    getPackets: () => invoke<PacketEntry[]>(IpcChannel.DebugGetPackets),
    clearLog: () => invoke(IpcChannel.DebugClearLog),
    replayPacket: (args: { raw: number[] }) => invoke(IpcChannel.DebugReplayPacket, args),
    setCapturing: (args: { capturing: boolean }) => invoke(IpcChannel.DebugSetCapturing, args),
    onPacketLogged: (fn: IpcEventListener<PacketEntry>) => on(IpcChannel.DebugPacketLogged, fn),
  },

  permissions: {
    check: () => invoke(IpcChannel.PermissionsCheck),
    installUdev: () => invoke(IpcChannel.PermissionsInstallUdev),
  },
}

contextBridge.exposeInMainWorld('electronAPI', api)

export type ElectronAPI = typeof api
