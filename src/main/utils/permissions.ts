import fs from 'fs'
import { execSync } from 'child_process'
import type { PermissionsStatus } from '../../shared/types/ipc'
import logger from './logger'

const UDEV_RULES_PATH = '/etc/udev/rules.d/99-g304-manager.rules'

export function checkPermissions(): PermissionsStatus {
  return {
    udevRulesInstalled: checkUdevRules(),
    inPlugdevGroup: checkPlugdevGroup(),
    canOpenDevice: checkUdevRules() && checkPlugdevGroup(),
  }
}

function checkUdevRules(): boolean {
  try {
    return fs.existsSync(UDEV_RULES_PATH)
  } catch {
    return false
  }
}

function checkPlugdevGroup(): boolean {
  try {
    const output = execSync('groups', { encoding: 'utf8' })
    return output.includes('plugdev')
  } catch (err) {
    logger.warn('Failed to check plugdev group:', err)
    return false
  }
}

export function installUdevRules(rulesSourcePath: string): void {
  const { execFileSync } = require('child_process')

  execFileSync('pkexec', [
    'bash',
    '-c',
    [
      `install -m 0644 "${rulesSourcePath}" "${UDEV_RULES_PATH}"`,
      'udevadm control --reload-rules',
      'udevadm trigger --subsystem-match=hidraw --action=change',
      `CURRENT_USER="$SUDO_USER"; if ! groups "$CURRENT_USER" | grep -q plugdev; then usermod -aG plugdev "$CURRENT_USER"; fi`,
    ].join(' && '),
  ])
}
