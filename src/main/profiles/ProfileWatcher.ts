import { execSync } from 'child_process'
import { profileManager } from './ProfileManager'
import { hidManager } from '../hid/HidManager'
import type { Profile } from '../../shared/types/profile'
import logger from '../utils/logger'

const POLL_INTERVAL_MS = 3000

export class ProfileWatcher {
  private timer: NodeJS.Timeout | null = null
  private lastActiveProcess = ''

  start(): void {
    if (this.timer) return
    this.timer = setInterval(() => this.poll(), POLL_INTERVAL_MS)
    logger.info('Profile watcher started')
  }

  stop(): void {
    if (this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  private async poll(): Promise<void> {
    const config = profileManager.loadConfig()
    if (!config.autoSwitch) return

    const processName = this.getActiveProcessName()
    if (!processName || processName === this.lastActiveProcess) return
    this.lastActiveProcess = processName

    const profiles = profileManager.listProfiles()
    const matched = this.findMatchingProfile(profiles, processName)
    if (!matched) return

    if (matched.id !== config.activeProfileId) {
      logger.info(`Auto-switching to profile "${matched.name}" for process "${processName}"`)
      profileManager.setActiveProfile(matched.id)
      await this.applyProfile(matched)
    }
  }

  private findMatchingProfile(profiles: Profile[], processName: string): Profile | null {
    for (const profile of profiles) {
      for (const rule of profile.processRules) {
        if (processName.toLowerCase().includes(rule.processName.toLowerCase())) {
          return profile
        }
      }
    }
    return null
  }

  private async applyProfile(profile: Profile): Promise<void> {
    try {
      if (hidManager.isConnected()) {
        const activeDpi = profile.dpiStages.find((s) => s.active && s.enabled)
        if (activeDpi) {
          await hidManager.setDpi(activeDpi.dpi)
        }
        await hidManager.setPollingRate(profile.pollingRate)
      }
    } catch (err) {
      logger.error('Failed to apply profile to device:', err)
    }
  }

  private getActiveProcessName(): string {
    try {
      const output = execSync(
        'qdbus org.kde.KWin /KWin activeWindow 2>/dev/null || xdotool getactivewindow getwindowname 2>/dev/null || echo ""',
        { encoding: 'utf8', timeout: 1000 },
      ).trim()
      return output
    } catch {
      return this.getActiveProcessFromProc()
    }
  }

  private getActiveProcessFromProc(): string {
    try {
      const output = execSync(
        'cat /proc/$(xdotool getactivewindow getwindowpid 2>/dev/null)/comm 2>/dev/null || echo ""',
        { encoding: 'utf8', timeout: 1000 },
      ).trim()
      return output
    } catch {
      return ''
    }
  }
}

export const profileWatcher = new ProfileWatcher()
