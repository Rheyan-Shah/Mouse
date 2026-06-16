export enum PacketDirection {
  In = 'in',
  Out = 'out',
}

export interface ParsedHidppPacket {
  reportId: number
  deviceIndex: number
  featureIndex: number
  funcIndex: number
  softwareId: number
  params: number[]
  isError: boolean
  errorCode?: number
}

export interface PacketEntry {
  id: string
  timestamp: number
  direction: PacketDirection
  raw: number[]
  parsed: ParsedHidppPacket | null
  label?: string
}
