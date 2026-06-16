import HID from 'node-hid'
import { EventEmitter } from 'events'
import { PacketDirection } from '../../shared/types/debug'
import { packetLogger } from '../debug/PacketLogger'
import logger from '../utils/logger'

export interface HidDeviceOptions {
  path: string
  deviceIndex: number
}

export class HidDevice extends EventEmitter {
  readonly path: string
  readonly deviceIndex: number

  private hid: HID.HIDAsync | null = null
  private isOpen = false
  private readLoopRunning = false

  constructor(options: HidDeviceOptions) {
    super()
    this.path = options.path
    this.deviceIndex = options.deviceIndex
  }

  async open(): Promise<void> {
    if (this.isOpen) return
    this.hid = await HID.HIDAsync.open(this.path)
    this.isOpen = true
    this.startReadLoop()
    logger.info(`HID device opened: ${this.path}`)
  }

  async close(): Promise<void> {
    this.isOpen = false
    this.readLoopRunning = false
    if (this.hid) {
      try {
        await this.hid.close()
      } catch (err) {
        logger.warn('Error closing HID device:', err)
      }
      this.hid = null
    }
    logger.info(`HID device closed: ${this.path}`)
  }

  async write(data: number[]): Promise<void> {
    if (!this.hid || !this.isOpen) {
      throw new Error('Device not open')
    }
    const buf = Buffer.from(data)
    packetLogger.log(PacketDirection.Out, buf)
    await this.hid.write(buf)
  }

  private startReadLoop(): void {
    if (this.readLoopRunning) return
    this.readLoopRunning = true
    this.runReadLoop().catch((err) => {
      if (this.isOpen) {
        logger.error('Read loop fatal error:', err)
        this.emit('error', err)
      }
    })
  }

  private async runReadLoop(): Promise<void> {
    while (this.isOpen && this.hid) {
      try {
        const data = await this.hid.read(2000)
        if (data && data.length > 0) {
          const bytes = Array.from(data as Buffer)
          packetLogger.log(PacketDirection.In, bytes)
          this.emit('data', bytes)
        }
      } catch (err) {
        if (this.isOpen) {
          const msg = (err as Error).message || ''
          if (msg.includes('could not read') || msg.includes('disconnected')) {
            logger.info('HID device disconnected during read')
            this.emit('disconnected')
            break
          }
          logger.error('HID read error:', err)
        }
      }
    }
    this.readLoopRunning = false
  }

  get opened(): boolean {
    return this.isOpen
  }
}
