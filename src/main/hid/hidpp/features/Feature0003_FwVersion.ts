import type { HidppProtocol } from '../HidppProtocol'
import type { FeatureRegistry } from '../FeatureRegistry'
import { FEATURE_ID } from '../../../../shared/constants/hidpp'
import type { FirmwareInfo } from '../../../../shared/types/device'
import logger from '../../../utils/logger'

const FUNC_GET_FW_INFO = 0x01

const FW_TYPE: Record<number, string> = {
  0: 'Bootloader',
  1: 'Application',
  2: 'Hardware',
}

export class Feature0003_FwVersion {
  constructor(
    private readonly protocol: HidppProtocol,
    private readonly registry: FeatureRegistry,
  ) {}

  async getFirmwareInfo(): Promise<FirmwareInfo[]> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.FIRMWARE_INFO)
    if (featureIndex === null) return []

    const countResponse = await this.protocol.sendRequest(featureIndex, 0x00)
    const entityCount = countResponse[4]

    const results: FirmwareInfo[] = []
    for (let i = 0; i < entityCount; i++) {
      try {
        const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_FW_INFO, [i])
        const type = resp[4]
        const prefix = String.fromCharCode(resp[5], resp[6], resp[7]).replace(/\0/g, '')
        const versionMajor = resp[8]
        const versionMinor = resp[9]
        const build = ((resp[10] << 8) | resp[11]).toString(10).padStart(4, '0')

        results.push({
          entity: i,
          type: FW_TYPE[type] ?? `Unknown(${type})`,
          prefix,
          version: `${versionMajor}.${versionMinor.toString().padStart(2, '0')}`,
          build,
        })
        logger.debug(`Firmware entity ${i}: ${prefix} ${versionMajor}.${versionMinor} build ${build}`)
      } catch (err) {
        logger.warn(`Failed to get firmware entity ${i}:`, err)
      }
    }

    return results
  }
}
