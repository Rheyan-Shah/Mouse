import type { HidppProtocol } from '../HidppProtocol'
import type { FeatureRegistry } from '../FeatureRegistry'
import { FEATURE_ID } from '../../../../shared/constants/hidpp'
import logger from '../../../utils/logger'

const FUNC_GET_SENSOR_DPI_LIST = 0x00
const FUNC_GET_SENSOR_DPI = 0x01
const FUNC_SET_SENSOR_DPI = 0x02

const SENSOR_INDEX = 0x00

export interface DpiCapabilities {
  supportedDpis: number[]
  isDpiRange: boolean
  dpiRange: { min: number; max: number; step: number } | null
}

export class Feature2201_DpiList {
  constructor(
    private readonly protocol: HidppProtocol,
    private readonly registry: FeatureRegistry,
  ) {}

  async getCapabilities(): Promise<DpiCapabilities | null> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.ADJUSTABLE_DPI)
    if (featureIndex === null) return null

    const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_SENSOR_DPI_LIST, [SENSOR_INDEX])
    const params = resp.slice(4)

    if (params[0] === 0xe8) {
      const min = (params[1] << 8) | params[2]
      const max = (params[3] << 8) | params[4]
      const step = (params[5] << 8) | params[6]
      logger.debug(`DPI range: ${min}–${max} step ${step}`)
      return { supportedDpis: [], isDpiRange: true, dpiRange: { min, max, step } }
    }

    const dpis: number[] = []
    for (let i = 0; i + 1 < params.length; i += 2) {
      const val = (params[i] << 8) | params[i + 1]
      if (val === 0) break
      dpis.push(val)
    }
    logger.debug(`DPI list: ${dpis.join(', ')}`)
    return { supportedDpis: dpis, isDpiRange: false, dpiRange: null }
  }

  async getCurrentDpi(): Promise<number | null> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.ADJUSTABLE_DPI)
    if (featureIndex === null) return null

    const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_SENSOR_DPI, [SENSOR_INDEX])
    const dpi = (resp[4] << 8) | resp[5]
    logger.debug(`Current DPI: ${dpi}`)
    return dpi
  }

  async setDpi(dpi: number): Promise<void> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.ADJUSTABLE_DPI)
    if (featureIndex === null) throw new Error('DPI feature not supported')

    const high = (dpi >> 8) & 0xff
    const low = dpi & 0xff
    await this.protocol.sendRequest(featureIndex, FUNC_SET_SENSOR_DPI, [SENSOR_INDEX, high, low])
    logger.info(`DPI set to ${dpi}`)
  }
}
