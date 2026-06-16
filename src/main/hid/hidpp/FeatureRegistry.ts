import type { HidppProtocol } from './HidppProtocol'
import { FEATURE_ID } from '../../../shared/constants/hidpp'
import logger from '../../utils/logger'

const ROOT_FEATURE_INDEX = 0x00
const GET_FEATURE_FUNC = 0x00

export class FeatureRegistry {
  private cache = new Map<number, number>()

  constructor(private readonly protocol: HidppProtocol) {}

  async getFeatureIndex(featureId: number): Promise<number | null> {
    if (this.cache.has(featureId)) {
      return this.cache.get(featureId)!
    }

    const high = (featureId >> 8) & 0xff
    const low = featureId & 0xff

    try {
      const response = await this.protocol.sendRequest(ROOT_FEATURE_INDEX, GET_FEATURE_FUNC, [high, low])
      const featureIndex = response[4]

      if (featureIndex === 0x00 && featureId !== FEATURE_ID.IROOT) {
        logger.debug(`Feature 0x${featureId.toString(16).padStart(4, '0')} not supported (returned index 0)`)
        return null
      }

      this.cache.set(featureId, featureIndex)
      logger.debug(`Feature 0x${featureId.toString(16).padStart(4, '0')} → index 0x${featureIndex.toString(16)}`)
      return featureIndex
    } catch (err) {
      logger.warn(`Failed to get feature index for 0x${featureId.toString(16).padStart(4, '0')}:`, err)
      return null
    }
  }

  async prefetchAll(featureIds: number[]): Promise<void> {
    await Promise.allSettled(featureIds.map((id) => this.getFeatureIndex(id)))
  }

  invalidate(): void {
    this.cache.clear()
  }

  getAll(): Map<number, number> {
    return new Map(this.cache)
  }
}
