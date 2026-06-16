import type { HidDevice } from '../HidDevice'
import {
  REPORT_ID,
  LONG_REPORT_LENGTH,
  SOFTWARE_ID,
  ERROR_REPORT_FEATURE_INDEX,
  HID_REQUEST_TIMEOUT_MS,
  HID_REQUEST_MAX_RETRIES,
} from '../../../shared/constants/hidpp'
import logger from '../../utils/logger'

export class HidppError extends Error {
  constructor(
    public readonly code: number,
    public readonly featureIndex: number,
    public readonly funcIndex: number,
    message: string,
  ) {
    super(message)
    this.name = 'HidppError'
  }
}

export class HidppTimeoutError extends Error {
  constructor(featureIndex: number, funcIndex: number) {
    super(`HID++ timeout waiting for response (feature=0x${featureIndex.toString(16)}, func=0x${funcIndex.toString(16)})`)
    this.name = 'HidppTimeoutError'
  }
}

interface PendingRequest {
  resolve: (data: number[]) => void
  reject: (err: Error) => void
  timeout: NodeJS.Timeout
  featureIndex: number
  funcIndex: number
}

export class HidppProtocol {
  private pendingRequests = new Map<number, PendingRequest>()
  private dataListener: ((bytes: number[]) => void) | null = null

  constructor(private readonly device: HidDevice) {
    this.dataListener = (bytes: number[]) => this.onData(bytes)
    device.on('data', this.dataListener)
  }

  destroy(): void {
    if (this.dataListener) {
      this.device.off('data', this.dataListener)
      this.dataListener = null
    }
    for (const pending of this.pendingRequests.values()) {
      clearTimeout(pending.timeout)
      pending.reject(new Error('Protocol destroyed'))
    }
    this.pendingRequests.clear()
  }

  async sendRequest(
    featureIndex: number,
    funcIndex: number,
    params: number[] = [],
    retries = HID_REQUEST_MAX_RETRIES,
  ): Promise<number[]> {
    const correlationKey = ((featureIndex & 0xff) << 8) | ((funcIndex & 0x0f) << 4) | SOFTWARE_ID

    const buf = this.buildLongReport(featureIndex, funcIndex, params)

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const result = await this.sendAndWait(buf, correlationKey, featureIndex, funcIndex)
        return result
      } catch (err) {
        if (err instanceof HidppError) throw err
        if (attempt === retries) throw err
        logger.warn(`HID++ request attempt ${attempt + 1} failed, retrying:`, err)
        await sleep(100)
      }
    }
    throw new HidppTimeoutError(featureIndex, funcIndex)
  }

  private sendAndWait(
    buf: number[],
    correlationKey: number,
    featureIndex: number,
    funcIndex: number,
  ): Promise<number[]> {
    return new Promise((resolve, reject) => {
      if (this.pendingRequests.has(correlationKey)) {
        this.pendingRequests.get(correlationKey)!.reject(new Error('Request superseded'))
        this.pendingRequests.delete(correlationKey)
      }

      const timeout = setTimeout(() => {
        this.pendingRequests.delete(correlationKey)
        reject(new HidppTimeoutError(featureIndex, funcIndex))
      }, HID_REQUEST_TIMEOUT_MS)

      this.pendingRequests.set(correlationKey, { resolve, reject, timeout, featureIndex, funcIndex })

      this.device.write(buf).catch((err) => {
        clearTimeout(timeout)
        this.pendingRequests.delete(correlationKey)
        reject(err)
      })
    })
  }

  private onData(bytes: number[]): void {
    if (bytes.length < 4) return

    const reportId = bytes[0]
    if (reportId !== REPORT_ID.LONG && reportId !== REPORT_ID.SHORT && reportId !== REPORT_ID.VERY_LONG) return

    const featureIndex = bytes[2]
    const byte3 = bytes[3]
    const funcIndex = (byte3 >> 4) & 0x0f
    const softwareId = byte3 & 0x0f

    if (featureIndex === ERROR_REPORT_FEATURE_INDEX) {
      const origFeatureIndex = bytes[3]
      const origFuncIndex = (bytes[4] >> 4) & 0x0f
      const errorCode = bytes[5]

      const key = ((origFeatureIndex & 0xff) << 8) | ((origFuncIndex & 0x0f) << 4) | SOFTWARE_ID
      const pending = this.pendingRequests.get(key)
      if (pending) {
        clearTimeout(pending.timeout)
        this.pendingRequests.delete(key)
        pending.reject(
          new HidppError(errorCode, origFeatureIndex, origFuncIndex, `HID++ error 0x${errorCode.toString(16)}`),
        )
      }
      return
    }

    if (softwareId !== SOFTWARE_ID) return

    const correlationKey = ((featureIndex & 0xff) << 8) | ((funcIndex & 0x0f) << 4) | SOFTWARE_ID
    const pending = this.pendingRequests.get(correlationKey)
    if (pending) {
      clearTimeout(pending.timeout)
      this.pendingRequests.delete(correlationKey)
      pending.resolve(bytes)
    }
  }

  private buildLongReport(featureIndex: number, funcIndex: number, params: number[]): number[] {
    const buf = new Array(LONG_REPORT_LENGTH).fill(0)
    buf[0] = REPORT_ID.LONG
    buf[1] = this.device.deviceIndex
    buf[2] = featureIndex & 0xff
    buf[3] = ((funcIndex & 0x0f) << 4) | (SOFTWARE_ID & 0x0f)
    for (let i = 0; i < params.length && i + 4 < LONG_REPORT_LENGTH; i++) {
      buf[4 + i] = params[i] & 0xff
    }
    return buf
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
