import { hidManager } from '../../hid/HidManager'
import { IpcChannel } from '../../../shared/types/ipc'
import type { ButtonId, ButtonAction, ButtonInfo } from '../../../shared/types/buttons'

export const buttonHandlers = {
  [IpcChannel.ButtonsGetAll]: async (): Promise<ButtonInfo[]> => {
    return hidManager.getAllButtons()
  },

  [IpcChannel.ButtonsSetAction]: async (args: { buttonId: ButtonId; action: ButtonAction }): Promise<void> => {
    await hidManager.setButtonAction(args.buttonId, args.action)
  },

  [IpcChannel.ButtonsResetAll]: async (): Promise<void> => {
    const buttons = await hidManager.getAllButtons()
    for (const button of buttons) {
      await hidManager.setButtonAction(button.id, button.defaultAction)
    }
  },
}
