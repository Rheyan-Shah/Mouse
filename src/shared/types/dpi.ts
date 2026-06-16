export interface DpiStage {
  index: number
  dpi: number
  color: string
  active: boolean
  enabled: boolean
}

export interface DpiConfig {
  stages: DpiStage[]
  activeStageIndex: number
  sensorIndex: number
}
