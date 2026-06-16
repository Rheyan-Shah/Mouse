import { v4 as uuidv4 } from 'uuid'
import type { PacketEntry, ParsedHidppPacket } from '../../shared/types/debug'
import { PacketDirection } from '../../shared/types/debug'
import { REPORT_ID, ERROR_REPORT_FEATURE_INDEX } from '../../shared/constants/hidpp'

const MAX_PACKETS = 1000

export class PacketLogger {
  private packets: PacketEntry[] = []
  private capturing = true
  private listeners: Array<(packet: PacketEntry) => void> = []

  setCapturing(capturing: boolean): void {
    this.capturing = capturing
  }

  log(direction: PacketDirection, raw: Buffer | number[], label?: string): void {
    if (!this.capturing) return

    const bytes = Array.from(raw)
    const entry: PacketEntry = {
      id: uuidv4(),
      timestamp: Date.now(),
      direction,
      raw: bytes,
      parsed: this.parseHidpp(bytes),
      label,
    }

    this.packets.push(entry)
    if (this.packets.length > MAX_PACKETS) {
      this.packets.shift()
    }

    for (const listener of this.listeners) {
      listener(entry)
    }
  }

  private parseHidpp(bytes: number[]): ParsedHidppPacket | null {
    if (bytes.length < 4) return null

    const reportId = bytes[0]
    if (reportId !== REPORT_ID.SHORT && reportId !== REPORT_ID.LONG && reportId !== REPORT_ID.VERY_LONG) {
      return null
    }

    const deviceIndex = bytes[1]
    const featureIndex = bytes[2]
    const byte3 = bytes[3]
    const funcIndex = (byte3 >> 4) & 0x0f
    const softwareId = byte3 & 0x0f
    const params = bytes.slice(4)
    const isError = featureIndex === ERROR_REPORT_FEATURE_INDEX

    return {
      reportId,
      deviceIndex,
      featureIndex,
      funcIndex,
      softwareId,
      params,
      isError,
      errorCode: isError ? bytes[4] : undefined,
    }
  }

  getPackets(): PacketEntry[] {
    return [...this.packets]
  }

  clear(): void {
    this.packets = []
  }

  onPacket(listener: (packet: PacketEntry) => void): () => void {
    this.listeners.push(listener)
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }
}

export const packetLogger = new PacketLogger()
