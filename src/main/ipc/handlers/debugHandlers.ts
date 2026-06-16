import { packetLogger } from '../../debug/PacketLogger'
import { hidManager } from '../../hid/HidManager'
import { IpcChannel } from '../../../shared/types/ipc'
import type { PacketEntry } from '../../../shared/types/debug'

export const debugHandlers = {
  [IpcChannel.DebugGetPackets]: (): PacketEntry[] => {
    return packetLogger.getPackets()
  },

  [IpcChannel.DebugClearLog]: (): void => {
    packetLogger.clear()
  },

  [IpcChannel.DebugReplayPacket]: async (args: { raw: number[] }): Promise<void> => {
    if (!hidManager.isConnected()) throw new Error('Device not connected')
    const device = (hidManager as any).device
    if (!device) throw new Error('No device handle')
    await device.write(args.raw)
  },

  [IpcChannel.DebugSetCapturing]: (args: { capturing: boolean }): void => {
    packetLogger.setCapturing(args.capturing)
  },
}
