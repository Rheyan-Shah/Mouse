import type { ElectronAPI } from '../../main/preload'

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

const api = window.electronAPI

export const bridge = {
  device: api.device,
  dpi: api.dpi,
  polling: api.polling,
  buttons: api.buttons,
  macros: api.macros,
  profiles: api.profiles,
  debug: api.debug,
  permissions: api.permissions,
}

export async function invokeAndUnwrap<T>(
  fn: () => Promise<{ success: boolean; data?: T; error?: string }>,
): Promise<T> {
  const result = await fn()
  if (!result.success) {
    throw new Error(result.error ?? 'IPC call failed')
  }
  return result.data as T
}
