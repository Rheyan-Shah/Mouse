import type { DpiStage } from '../types/dpi'
import type { Profile } from '../types/profile'
import { PollingRate } from '../types/polling'

export const DEFAULT_DPI_STAGES: DpiStage[] = [
  { index: 0, dpi: 400, color: '#ff3333', active: false, enabled: true },
  { index: 1, dpi: 800, color: '#ff9900', active: true, enabled: true },
  { index: 2, dpi: 1600, color: '#00cc44', active: false, enabled: true },
  { index: 3, dpi: 3200, color: '#0099ff', active: false, enabled: true },
  { index: 4, dpi: 6400, color: '#cc00ff', active: false, enabled: false },
]

export const DEFAULT_PROFILE: Omit<Profile, 'id' | 'createdAt' | 'updatedAt'> = {
  name: 'Default',
  dpiStages: DEFAULT_DPI_STAGES,
  pollingRate: PollingRate.Hz1000,
  buttonAssignments: {},
  processRules: [],
  isDefault: true,
}
