import { profileManager } from '../../profiles/ProfileManager'
import { hidManager } from '../../hid/HidManager'
import { IpcChannel } from '../../../shared/types/ipc'
import type { Profile } from '../../../shared/types/profile'
import logger from '../../utils/logger'

export const profileHandlers = {
  [IpcChannel.ProfileList]: (): Profile[] => {
    return profileManager.listProfiles()
  },

  [IpcChannel.ProfileGet]: (args: { id: string }): Profile | null => {
    return profileManager.getProfile(args.id)
  },

  [IpcChannel.ProfileSave]: (profile: Profile): void => {
    profileManager.saveProfile(profile)
  },

  [IpcChannel.ProfileDelete]: (args: { id: string }): void => {
    profileManager.deleteProfile(args.id)
  },

  [IpcChannel.ProfileSetActive]: (args: { id: string }): void => {
    profileManager.setActiveProfile(args.id)
  },

  [IpcChannel.ProfileApply]: async (args: { id: string }): Promise<void> => {
    const profile = profileManager.getProfile(args.id)
    if (!profile) throw new Error(`Profile ${args.id} not found`)
    if (!hidManager.isConnected()) return

    const activeDpi = profile.dpiStages.find((s) => s.active && s.enabled)
    if (activeDpi) await hidManager.setDpi(activeDpi.dpi)
    await hidManager.setPollingRate(profile.pollingRate)
    logger.info(`Profile applied: ${profile.name}`)
  },

  [IpcChannel.ProfileExport]: (args: { id: string }): string => {
    return profileManager.exportProfile(args.id)
  },

  [IpcChannel.ProfileImport]: (args: { jsonPath: string }): Profile => {
    return profileManager.importProfile(args.jsonPath)
  },
}
