export enum ConnectionState {
  Disconnected = 'disconnected',
  Connecting = 'connecting',
  Connected = 'connected',
  Error = 'error',
}

export interface FirmwareInfo {
  entity: number
  type: string
  prefix: string
  version: string
  build: string
}

export interface BatteryInfo {
  level: number
  nextLevel: number
  status: BatteryStatus
}

export enum BatteryStatus {
  Discharging = 'discharging',
  Recharging = 'recharging',
  AlmostFull = 'almost_full',
  Full = 'full',
  SlowRecharge = 'slow_recharge',
  InvalidBattery = 'invalid_battery',
  Thermal = 'thermal',
  Charging = 'charging',
}

export interface DeviceCapabilities {
  hasDpi: boolean
  hasPollingRate: boolean
  hasButtonRemap: boolean
  hasBattery: boolean
  hasFirmwareInfo: boolean
  supportedPollingRates: number[]
  dpiRange: { min: number; max: number; step: number } | null
  dpiList: number[] | null
  buttonCount: number
}

export interface DeviceInfo {
  path: string
  vendorId: number
  productId: number
  productName: string
  manufacturer: string
  serialNumber: string
  firmware: FirmwareInfo | null
  battery: BatteryInfo | null
  capabilities: DeviceCapabilities
  connectionMode: 'wireless' | 'wired'
}
