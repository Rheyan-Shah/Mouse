import type { HidppProtocol } from '../HidppProtocol'
import type { FeatureRegistry } from '../FeatureRegistry'
import { FEATURE_ID } from '../../../../shared/constants/hidpp'
import { ActionType, ButtonId, type ButtonInfo, type ButtonAction } from '../../../../shared/types/buttons'
import logger from '../../../utils/logger'

const FUNC_GET_COUNT = 0x00
const FUNC_GET_CAPABILITIES = 0x01
const FUNC_GET_REPORTING = 0x02
const FUNC_SET_REPORTING = 0x03

const CONTROL_ID_TO_BUTTON: Record<number, ButtonId> = {
  0x0050: ButtonId.Left,
  0x0051: ButtonId.Right,
  0x0052: ButtonId.Middle,
  0x0053: ButtonId.SideBack,
  0x0056: ButtonId.SideForward,
  0x00c3: ButtonId.DpiCycle,
  0x00c4: ButtonId.DpiCycle,
}

export class Feature1B04_SpecialKeys {
  constructor(
    private readonly protocol: HidppProtocol,
    private readonly registry: FeatureRegistry,
  ) {}

  async getButtonCount(): Promise<number> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.SPECIAL_KEYS_BUTTONS)
    if (featureIndex === null) return 0

    const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_COUNT)
    return resp[4]
  }

  async getAllButtons(): Promise<ButtonInfo[]> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.SPECIAL_KEYS_BUTTONS)
    if (featureIndex === null) return []

    const count = await this.getButtonCount()
    const buttons: ButtonInfo[] = []

    for (let i = 0; i < count; i++) {
      try {
        const resp = await this.protocol.sendRequest(featureIndex, FUNC_GET_CAPABILITIES, [i])
        const controlId = (resp[4] << 8) | resp[5]
        const taskId = (resp[6] << 8) | resp[7]
        const reportableActions = resp[8]

        const buttonId = CONTROL_ID_TO_BUTTON[controlId] ?? ButtonId.Left
        const defaultAction: ButtonAction = { type: ActionType.Default }

        buttons.push({
          id: buttonId,
          hardwareIndex: i,
          controlId,
          taskId,
          defaultAction,
          currentAction: defaultAction,
          reportableActions,
        })
        logger.debug(`Button ${i}: controlId=0x${controlId.toString(16)} taskId=0x${taskId.toString(16)} id=${buttonId}`)
      } catch (err) {
        logger.warn(`Failed to get button ${i} capabilities:`, err)
      }
    }

    return buttons
  }

  async setButtonReporting(hardwareIndex: number, remap: boolean): Promise<void> {
    const featureIndex = await this.registry.getFeatureIndex(FEATURE_ID.SPECIAL_KEYS_BUTTONS)
    if (featureIndex === null) throw new Error('Special keys feature not supported')

    const flags = remap ? 0x01 : 0x00
    await this.protocol.sendRequest(featureIndex, FUNC_SET_REPORTING, [hardwareIndex, flags, 0x00])
    logger.info(`Button ${hardwareIndex} reporting set to remap=${remap}`)
  }
}
