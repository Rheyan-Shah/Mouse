import fs from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'
import { getProfilesDir, getConfigDir } from '../utils/configDir'
import type { Profile, ProfileConfig } from '../../shared/types/profile'
import { DEFAULT_DPI_STAGES } from '../../shared/constants/defaults'
import { PollingRate } from '../../shared/types/polling'
import logger from '../utils/logger'

const CONFIG_FILE = 'config.json'

export class ProfileManager {
  private configPath(): string {
    return path.join(getConfigDir(), CONFIG_FILE)
  }

  private profileDir(): string {
    return getProfilesDir()
  }

  private profilePath(id: string): string {
    return path.join(this.profileDir(), `${id}.json`)
  }

  loadConfig(): ProfileConfig {
    const configPath = this.configPath()
    if (!fs.existsSync(configPath)) {
      const defaultConfig = this.createDefaultConfig()
      this.saveConfig(defaultConfig)
      return defaultConfig
    }
    return JSON.parse(fs.readFileSync(configPath, 'utf8')) as ProfileConfig
  }

  private saveConfig(config: ProfileConfig): void {
    fs.writeFileSync(this.configPath(), JSON.stringify(config, null, 2), 'utf8')
  }

  private createDefaultConfig(): ProfileConfig {
    const defaultProfile = this.createDefaultProfile()
    this.saveProfile(defaultProfile)
    return {
      activeProfileId: defaultProfile.id,
      autoSwitch: false,
      profiles: [defaultProfile],
    }
  }

  private createDefaultProfile(): Profile {
    const now = new Date().toISOString()
    return {
      id: uuidv4(),
      name: 'Default',
      dpiStages: DEFAULT_DPI_STAGES,
      pollingRate: PollingRate.Hz1000,
      buttonAssignments: {},
      processRules: [],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    }
  }

  listProfiles(): Profile[] {
    const dir = this.profileDir()
    const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    return files.map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) as Profile)
  }

  getProfile(id: string): Profile | null {
    const fp = this.profilePath(id)
    if (!fs.existsSync(fp)) return null
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as Profile
  }

  saveProfile(profile: Profile): void {
    if (!profile.id) profile.id = uuidv4()
    const now = new Date().toISOString()
    if (!profile.createdAt) profile.createdAt = now
    profile.updatedAt = now
    fs.writeFileSync(this.profilePath(profile.id), JSON.stringify(profile, null, 2), 'utf8')
    logger.info(`Profile saved: ${profile.name} (${profile.id})`)
  }

  deleteProfile(id: string): void {
    const fp = this.profilePath(id)
    if (fs.existsSync(fp)) {
      fs.unlinkSync(fp)
      logger.info(`Profile deleted: ${id}`)
    }
  }

  setActiveProfile(id: string): void {
    const config = this.loadConfig()
    config.activeProfileId = id
    this.saveConfig(config)
  }

  exportProfile(id: string): string {
    const profile = this.getProfile(id)
    if (!profile) throw new Error(`Profile ${id} not found`)
    return JSON.stringify(profile, null, 2)
  }

  importProfile(jsonPath: string): Profile {
    const raw = fs.readFileSync(jsonPath, 'utf8')
    const profile = JSON.parse(raw) as Profile
    profile.id = uuidv4()
    profile.name = `${profile.name} (imported)`
    profile.isDefault = false
    this.saveProfile(profile)
    return profile
  }
}

export const profileManager = new ProfileManager()
