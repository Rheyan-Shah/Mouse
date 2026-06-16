import type { DeviceInfo, BatteryInfo } from './device'
import type { DpiStage } from './dpi'
import type { PollingRate } from './polling'
import type { ButtonId, ButtonAction, ButtonInfo } from './buttons'
import type { MacroDefinition } from './macro'
import type { Profile } from './profile'
import type { PacketEntry } from './debug'

export enum IpcChannel {
  // Device
  DeviceScan = 'device:scan',
  DeviceGetInfo = 'device:getInfo',
  DeviceGetCapabilities = 'device:getCapabilities',

  // Events pushed from main to renderer
  DeviceConnected = 'device:connected',
  DeviceDisconnected = 'device:disconnected',
  DeviceBatteryUpdate = 'device:batteryUpdate',
  DeviceError = 'device:error',

  // DPI
  DpiGetStages = 'dpi:getStages',
  DpiSetStage = 'dpi:setStage',
  DpiSetActiveStage = 'dpi:setActiveStage',
  DpiApplyAll = 'dpi:applyAll',

  // Polling Rate
  PollingGetRate = 'polling:getRate',
  PollingSetRate = 'polling:setRate',
  PollingGetSupported = 'polling:getSupported',

  // Buttons
  ButtonsGetAll = 'buttons:getAll',
  ButtonsSetAction = 'buttons:setAction',
  ButtonsResetAll = 'buttons:resetAll',

  // Macros
  MacroList = 'macro:list',
  MacroGet = 'macro:get',
  MacroSave = 'macro:save',
  MacroDelete = 'macro:delete',

  // Profiles
  ProfileList = 'profile:list',
  ProfileGet = 'profile:get',
  ProfileSave = 'profile:save',
  ProfileDelete = 'profile:delete',
  ProfileSetActive = 'profile:setActive',
  ProfileApply = 'profile:apply',
  ProfileExport = 'profile:export',
  ProfileImport = 'profile:import',

  // Debug
  DebugGetPackets = 'debug:getPackets',
  DebugClearLog = 'debug:clearLog',
  DebugReplayPacket = 'debug:replayPacket',
  DebugPacketLogged = 'debug:packetLogged',
  DebugSetCapturing = 'debug:setCapturing',

  // Permissions
  PermissionsCheck = 'permissions:check',
  PermissionsInstallUdev = 'permissions:installUdev',
}

export interface IpcResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export type IpcInvokeMap = {
  [IpcChannel.DeviceScan]: [void, DeviceInfo | null]
  [IpcChannel.DeviceGetInfo]: [void, DeviceInfo | null]
  [IpcChannel.DeviceGetCapabilities]: [void, DeviceInfo['capabilities'] | null]
  [IpcChannel.DpiGetStages]: [void, DpiStage[]]
  [IpcChannel.DpiSetStage]: [{ stageIndex: number; dpi: number }, void]
  [IpcChannel.DpiSetActiveStage]: [{ stageIndex: number }, void]
  [IpcChannel.DpiApplyAll]: [DpiStage[], void]
  [IpcChannel.PollingGetRate]: [void, PollingRate]
  [IpcChannel.PollingSetRate]: [{ rate: PollingRate }, void]
  [IpcChannel.PollingGetSupported]: [void, PollingRate[]]
  [IpcChannel.ButtonsGetAll]: [void, ButtonInfo[]]
  [IpcChannel.ButtonsSetAction]: [{ buttonId: ButtonId; action: ButtonAction }, void]
  [IpcChannel.ButtonsResetAll]: [void, void]
  [IpcChannel.MacroList]: [void, MacroDefinition[]]
  [IpcChannel.MacroGet]: [{ id: string }, MacroDefinition | null]
  [IpcChannel.MacroSave]: [MacroDefinition, void]
  [IpcChannel.MacroDelete]: [{ id: string }, void]
  [IpcChannel.ProfileList]: [void, Profile[]]
  [IpcChannel.ProfileGet]: [{ id: string }, Profile | null]
  [IpcChannel.ProfileSave]: [Profile, void]
  [IpcChannel.ProfileDelete]: [{ id: string }, void]
  [IpcChannel.ProfileSetActive]: [{ id: string }, void]
  [IpcChannel.ProfileApply]: [{ id: string }, void]
  [IpcChannel.ProfileExport]: [{ id: string }, string]
  [IpcChannel.ProfileImport]: [{ jsonPath: string }, Profile]
  [IpcChannel.DebugGetPackets]: [void, PacketEntry[]]
  [IpcChannel.DebugClearLog]: [void, void]
  [IpcChannel.DebugReplayPacket]: [{ raw: number[] }, void]
  [IpcChannel.DebugSetCapturing]: [{ capturing: boolean }, void]
  [IpcChannel.PermissionsCheck]: [void, PermissionsStatus]
  [IpcChannel.PermissionsInstallUdev]: [void, void]
}

export interface PermissionsStatus {
  udevRulesInstalled: boolean
  inPlugdevGroup: boolean
  canOpenDevice: boolean
}
