import { hidManager } from '../../hid/HidManager'
import { IpcChannel } from '../../../shared/types/ipc'
import type { DpiStage } from '../../../shared/types/dpi'

export const dpiHandlers = {
  [IpcChannel.DpiGetStages]: async (): Promise<DpiStage[]> => {
    return hidManager.getDpiStages()
  },

  [IpcChannel.DpiSetStage]: async (args: { stageIndex: number; dpi: number }): Promise<void> => {
    await hidManager.setDpi(args.dpi)
  },

  [IpcChannel.DpiSetActiveStage]: async (_args: { stageIndex: number }): Promise<void> => {
  },

  [IpcChannel.DpiApplyAll]: async (stages: DpiStage[]): Promise<void> => {
    const active = stages.find((s) => s.active && s.enabled)
    if (active) {
      await hidManager.setDpi(active.dpi)
    }
  },
}
