import HID from 'node-hid'
import { EventEmitter } from 'events'
import { HidDevice } from './HidDevice'
import { HidppProtocol } from './hidpp/HidppProtocol'
import { FeatureRegistry } from './hidpp/FeatureRegistry'
import { Feature0003_FwVersion } from './hidpp/features/Feature0003_FwVersion'
import { Feature1000_Battery } from './hidpp/features/Feature1000_Battery'
import { Feature2201_DpiList } from './hidpp/features/Feature2201_DpiList'
import { Feature8060_ReportRate } from './hidpp/features/Feature8060_ReportRate'
import { Feature1B04_SpecialKeys } from './hidpp/features/Feature1B04_SpecialKeys'
import {
  LOGITECH_VID,
  DEVICE_PIDS,
  WIRELESS_DEVICE_INDEX,
  BATTERY_POLL_INTERVAL_MS,
  FEATURE_ID,
} from '../../shared/constants/hidpp'
import type { DeviceInfo, BatteryInfo } from '../../shared/types/device'
import { ConnectionState } from '../../shared/types/device'
import type { DpiStage } from '../../shared/types/dpi'
import { PollingRate } from '../../shared/types/polling'
import type { ButtonInfo, ButtonId, ButtonAction } from '../../shared/types/buttons'
import logger from '../utils/logger'

const KNOWN_PIDS = Object.values(DEVICE_PIDS)
const VENDOR_SPECIFIC_USAGE_PAGE = 0xff00
const HOTPLUG_POLL_MS = 2000

export class HidManager extends EventEmitter {
  private device: HidDevice | null = null
  private protocol: HidppProtocol | null = null
  private registry: FeatureRegistry | null = null

  private fw: Feature0003_FwVersion | null = null
  private battery: Feature1000_Battery | null = null
  private dpi: Feature2201_DpiList | null = null
  private reportRate: Feature8060_ReportRate | null = null
  private specialKeys: Feature1B04_SpecialKeys | null = null

  private batteryPollTimer: NodeJS.Timeout | null = null
  private hotplugPollTimer: NodeJS.Timeout | null = null
  private currentDeviceInfo: DeviceInfo | null = null
  connectionState: ConnectionState = ConnectionState.Disconnected

  async initialize(): Promise<void> {
    await this.scan()
    this.startHotplugPoll()
  }

  async scan(): Promise<DeviceInfo | null> {
    const deviceDesc = this.findDevice()
    if (!deviceDesc) {
      logger.info('No G304/G305 device found')
      return null
    }

    if (this.device?.path === deviceDesc.path) {
      return this.currentDeviceInfo
    }

    await this.disconnect()

    this.connectionState = ConnectionState.Connecting
    this.emit('connectionStateChanged', this.connectionState)

    try {
      const hidDevice = new HidDevice({
        path: deviceDesc.path,
        deviceIndex: WIRELESS_DEVICE_INDEX,
      })

      hidDevice.on('disconnected', () => this.handleDisconnect())
      hidDevice.on('error', (err) => {
        logger.error('HID device error:', err)
        this.handleDisconnect()
      })

      await hidDevice.open()
      this.device = hidDevice

      const protocol = new HidppProtocol(hidDevice)
      this.protocol = protocol

      const registry = new FeatureRegistry(protocol)
      this.registry = registry

      await registry.prefetchAll([
        FEATURE_ID.FIRMWARE_INFO,
        FEATURE_ID.BATTERY_STATUS,
        FEATURE_ID.ADJUSTABLE_DPI,
        FEATURE_ID.REPORT_RATE,
        FEATURE_ID.SPECIAL_KEYS_BUTTONS,
      ])

      this.fw = new Feature0003_FwVersion(protocol, registry)
      this.battery = new Feature1000_Battery(protocol, registry)
      this.dpi = new Feature2201_DpiList(protocol, registry)
      this.reportRate = new Feature8060_ReportRate(protocol, registry)
      this.specialKeys = new Feature1B04_SpecialKeys(protocol, registry)

      const info = await this.buildDeviceInfo(deviceDesc)
      this.currentDeviceInfo = info
      this.connectionState = ConnectionState.Connected
      this.emit('connectionStateChanged', this.connectionState)
      this.emit('deviceConnected', info)

      this.startBatteryPoll()
      logger.info(`Device connected: ${info.productName}`)
      return info
    } catch (err) {
      logger.error('Failed to connect to device:', err)
      this.connectionState = ConnectionState.Error
      this.emit('connectionStateChanged', this.connectionState)
      this.emit('deviceError', (err as Error).message)
      await this.disconnect()
      return null
    }
  }

  private async buildDeviceInfo(desc: HID.Device): Promise<DeviceInfo> {
    const fwEntities = await this.fw!.getFirmwareInfo()
    const batteryStatus = await this.battery!.getBatteryStatus()
    const dpiCaps = await this.dpi!.getCapabilities()
    const supportedRates = await this.reportRate!.getSupportedRates()
    const buttonCount = await this.specialKeys!.getButtonCount()

    return {
      path: desc.path ?? '',
      vendorId: desc.vendorId,
      productId: desc.productId,
      productName: desc.product ?? 'Logitech G304/G305',
      manufacturer: desc.manufacturer ?? 'Logitech',
      serialNumber: desc.serialNumber ?? '',
      firmware: fwEntities[0] ?? null,
      battery: batteryStatus,
      connectionMode: 'wireless',
      capabilities: {
        hasDpi: dpiCaps !== null,
        hasPollingRate: supportedRates.length > 0,
        hasButtonRemap: buttonCount > 0,
        hasBattery: batteryStatus !== null,
        hasFirmwareInfo: fwEntities.length > 0,
        supportedPollingRates: supportedRates,
        dpiRange: dpiCaps?.dpiRange ?? null,
        dpiList: dpiCaps?.supportedDpis ?? null,
        buttonCount,
      },
    }
  }

  private findDevice(): HID.Device | null {
    const devices = HID.devices()
    return (
      devices.find(
        (d) =>
          d.vendorId === LOGITECH_VID &&
          KNOWN_PIDS.includes(d.productId as (typeof KNOWN_PIDS)[number]) &&
          d.path &&
          (d.usagePage === VENDOR_SPECIFIC_USAGE_PAGE || d.interface === 2),
      ) ?? null
    )
  }

  private async handleDisconnect(): Promise<void> {
    logger.info('Device disconnected')
    const info = this.currentDeviceInfo
    await this.disconnect()
    this.emit('deviceDisconnected', info)
  }

  private async disconnect(): Promise<void> {
    this.stopBatteryPoll()

    if (this.protocol) {
      this.protocol.destroy()
      this.protocol = null
    }
    if (this.device) {
      await this.device.close()
      this.device = null
    }

    this.registry = null
    this.fw = null
    this.battery = null
    this.dpi = null
    this.reportRate = null
    this.specialKeys = null
    this.currentDeviceInfo = null
    this.connectionState = ConnectionState.Disconnected
  }

  private startHotplugPoll(): void {
    this.hotplugPollTimer = setInterval(async () => {
      if (this.connectionState === ConnectionState.Disconnected) {
        await this.scan()
      }
    }, HOTPLUG_POLL_MS)
  }

  private startBatteryPoll(): void {
    this.batteryPollTimer = setInterval(async () => {
      if (!this.battery || this.connectionState !== ConnectionState.Connected) return
      try {
        const info = await this.battery.getBatteryStatus()
        if (info && this.currentDeviceInfo) {
          this.currentDeviceInfo.battery = info
          this.emit('batteryUpdate', info)
        }
      } catch (err) {
        logger.warn('Battery poll failed:', err)
      }
    }, BATTERY_POLL_INTERVAL_MS)
  }

  private stopBatteryPoll(): void {
    if (this.batteryPollTimer) {
      clearInterval(this.batteryPollTimer)
      this.batteryPollTimer = null
    }
  }

  async destroy(): Promise<void> {
    if (this.hotplugPollTimer) {
      clearInterval(this.hotplugPollTimer)
      this.hotplugPollTimer = null
    }
    await this.disconnect()
  }

  getDeviceInfo(): DeviceInfo | null {
    return this.currentDeviceInfo
  }

  isConnected(): boolean {
    return this.connectionState === ConnectionState.Connected
  }

  async getDpiStages(): Promise<DpiStage[]> {
    if (!this.dpi || !this.isConnected()) return []
    const currentDpi = await this.dpi.getCurrentDpi()
    return currentDpi !== null
      ? [{ index: 0, dpi: currentDpi, color: '#00d4ff', active: true, enabled: true }]
      : []
  }

  async setDpi(dpi: number): Promise<void> {
    if (!this.dpi) throw new Error('DPI feature not available')
    await this.dpi.setDpi(dpi)
  }

  async getPollingRate(): Promise<PollingRate | null> {
    if (!this.reportRate) return null
    return this.reportRate.getCurrentRate()
  }

  async getSupportedPollingRates(): Promise<PollingRate[]> {
    if (!this.reportRate) return []
    return this.reportRate.getSupportedRates()
  }

  async setPollingRate(rate: PollingRate): Promise<void> {
    if (!this.reportRate) throw new Error('Report rate feature not available')
    await this.reportRate.setRate(rate)
  }

  async getAllButtons(): Promise<ButtonInfo[]> {
    if (!this.specialKeys) return []
    return this.specialKeys.getAllButtons()
  }

  async setButtonAction(buttonId: ButtonId, action: ButtonAction): Promise<void> {
    if (!this.specialKeys) throw new Error('Special keys feature not available')
    const buttons = await this.specialKeys.getAllButtons()
    const button = buttons.find((b) => b.id === buttonId)
    if (!button) throw new Error(`Button ${buttonId} not found`)
    await this.specialKeys.setButtonReporting(button.hardwareIndex, true)
    logger.info(`Button ${buttonId} action set to ${action.type}`)
  }
}

export const hidManager = new HidManager()
