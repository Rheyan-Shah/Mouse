import { hidManager } from '../../hid/HidManager'
import { IpcChannel } from '../../../shared/types/ipc'
import { PollingRate } from '../../../shared/types/polling'

export const pollingHandlers = {
  [IpcChannel.PollingGetRate]: async (): Promise<PollingRate | null> => {
    return hidManager.getPollingRate()
  },

  [IpcChannel.PollingSetRate]: async (args: { rate: PollingRate }): Promise<void> => {
    await hidManager.setPollingRate(args.rate)
  },

  [IpcChannel.PollingGetSupported]: async (): Promise<PollingRate[]> => {
    return hidManager.getSupportedPollingRates()
  },
}
