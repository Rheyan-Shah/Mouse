import type { HidppProtocol } from '../HidppProtocol'
import type { FeatureRegistry } from '../FeatureRegistry'
import { FEATURE_ID } from '../../../../shared/constants/hidpp'
import { BatteryStatus, type BatteryInfo } from '../../../../shared/types/device'
import logger from '../../../utils/logger'

const FUNC_GET_BATTERY_LEVEL_STATUS = 0x00

const STATUS_MAP: Record<number, BatteryStatus> = {
  0: BatteryStatus.Discharging,
  1: BatteryStatus.Recharging,
  2: BatteryStatus.AlmostFull,
  3: BatteryStatus.Full,
  4: BatteryStatus.SlowRecharge,
  5: BatteryStatus.InvalidBattery,
  6: BatteryStatus.Thermal,
  7: BatteryStatus.Charging,
}

export class Feature1000_Battery {
  constructor(
    private readonly protocol: HidppProtocol,
    private readonly registry: FeatureRegistry,
  ) {}

  async getBatteryStatus(): Promise<BatteryInfo | null> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.BATTERY_STATUS)
    if (featureIndex === null) {
      logger.debug('Battery feature (0x1000) not supported')
      return null
    }

    const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_BATTERY_LEVEL_STATUS)
    const level = resp[4]
    const nextLevel = resp[5]
    const status = STATUS_MAP[resp[6]] ?? BatteryStatus.Discharging

    logger.debug(`Battery: ${level}% status=${status}`)
    return { level, nextLevel, status }
  }
}
