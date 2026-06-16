import { macroStorage } from '../../macros/MacroStorage'
import { IpcChannel } from '../../../shared/types/ipc'
import type { MacroDefinition } from '../../../shared/types/macro'

export const macroHandlers = {
  [IpcChannel.MacroList]: (): MacroDefinition[] => {
    return macroStorage.list()
  },

  [IpcChannel.MacroGet]: (args: { id: string }): MacroDefinition | null => {
    return macroStorage.get(args.id)
  },

  [IpcChannel.MacroSave]: (macro: MacroDefinition): void => {
    macroStorage.save(macro)
  },

  [IpcChannel.MacroDelete]: (args: { id: string }): void => {
    macroStorage.delete(args.id)
  },
}
