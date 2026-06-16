import { hidManager } from '../../hid/HidManager'
import { IpcChannel } from '../../../shared/types/ipc'
import type { DeviceInfo } from '../../../shared/types/device'

export const deviceHandlers = {
  [IpcChannel.DeviceScan]: async (): Promise<DeviceInfo | null> => {
    return hidManager.scan()
  },

  [IpcChannel.DeviceGetInfo]: async (): Promise<DeviceInfo | null> => {
    return hidManager.getDeviceInfo()
  },

  [IpcChannel.DeviceGetCapabilities]: async (): Promise<DeviceInfo['capabilities'] | null> => {
    return hidManager.getDeviceInfo()?.capabilities ?? null
  },
}
