import type { DpiStage } from './dpi'
import type { PollingRate } from './polling'
import type { ButtonAssignments } from './buttons'

export interface ProcessRule {
  id: string
  processName: string
  profileId: string
}

export interface Profile {
  id: string
  name: string
  dpiStages: DpiStage[]
  pollingRate: PollingRate
  buttonAssignments: ButtonAssignments
  processRules: ProcessRule[]
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export interface ProfileConfig {
  activeProfileId: string
  autoSwitch: boolean
  profiles: Profile[]
}
