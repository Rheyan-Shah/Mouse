import path from 'path'
import { app } from 'electron'
import { checkPermissions, installUdevRules } from '../../utils/permissions'
import { IpcChannel } from '../../../shared/types/ipc'
import type { PermissionsStatus } from '../../../shared/types/ipc'

export const permissionHandlers = {
  [IpcChannel.PermissionsCheck]: (): PermissionsStatus => {
    return checkPermissions()
  },

  [IpcChannel.PermissionsInstallUdev]: (): void => {
    const rulesSource = app.isPackaged
      ? path.join(process.resourcesPath, 'linux', '99-g304-manager.rules')
      : path.join(__dirname, '..', '..', '..', '..', 'linux', '99-g304-manager.rules')
    installUdevRules(rulesSource)
  },
}
