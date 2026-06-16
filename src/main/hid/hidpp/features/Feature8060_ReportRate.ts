import type { HidppProtocol } from '../HidppProtocol'
import type { FeatureRegistry } from '../FeatureRegistry'
import { FEATURE_ID, MS_TO_HZ, HZ_TO_MS } from '../../../../shared/constants/hidpp'
import { PollingRate } from '../../../../shared/types/polling'
import logger from '../../../utils/logger'

const FUNC_GET_SUPPORTED_REPORT_RATE_LIST = 0x00
const FUNC_GET_REPORT_RATE = 0x01
const FUNC_SET_REPORT_RATE = 0x02

export class Feature8060_ReportRate {
  constructor(
    private readonly protocol: HidppProtocol,
    private readonly registry: FeatureRegistry,
  ) {}

  async getSupportedRates(): Promise<PollingRate[]> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.REPORT_RATE)
    if (featureIndex === null) return []

    const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_SUPPORTED_REPORT_RATE_LIST)
    const bitmask = resp[4]
    const rates: PollingRate[] = []

    const bitToMs: Record<number, number> = { 0: 8, 1: 4, 2: 2, 3: 1 }
    for (const [bit, ms] of Object.entries(bitToMs)) {
      if (bitmask & (1 << Number(bit))) {
        const hz = MS_TO_HZ[ms]
        if (hz) rates.push(hz as PollingRate)
      }
    }

    logger.debug(`Supported polling rates: ${rates.join(', ')}Hz`)
    return rates
  }

  async getCurrentRate(): Promise<PollingRate | null> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.REPORT_RATE)
    if (featureIndex === null) return null

    const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_REPORT_RATE)
    const ms = resp[4]
    const hz = MS_TO_HZ[ms]
    logger.debug(`Current polling rate: ${hz}Hz (${ms}ms)`)
    return hz as PollingRate ?? null
  }

  async setRate(rate: PollingRate): Promise<void> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.REPORT_RATE)
    if (featureIndex === null) throw new Error('Report rate feature not supported')

    const ms = HZ_TO_MS[rate]
    if (!ms) throw new Error(`Invalid polling rate: ${rate}`)

    await this.protocol.sendRequest(featureIndex, FUNC_SET_REPORT_RATE, [ms])
    logger.info(`Polling rate set to ${rate}Hz (${ms}ms)`)
  }
}
