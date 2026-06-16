export enum PollingRate {
  Hz125 = 125,
  Hz250 = 250,
  Hz500 = 500,
  Hz1000 = 1000,
}

export const POLLING_RATE_OPTIONS = [
  PollingRate.Hz125,
  PollingRate.Hz250,
  PollingRate.Hz500,
  PollingRate.Hz1000,
] as const
