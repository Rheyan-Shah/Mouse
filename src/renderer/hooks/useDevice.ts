import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { bridge } from '../api/bridge'
import {
  deviceConnected,
  deviceDisconnected,
  batteryUpdated,
  deviceError,
  scanDevice,
  getDeviceInfo,
} from '../store/deviceSlice'
import type { RootState, AppDispatch } from '../store/store'

export function useDevice() {
  const dispatch = useDispatch<AppDispatch>()
  const device = useSelector((state: RootState) => state.device)

  useEffect(() => {
    dispatch(getDeviceInfo())

    const unsubConnected = bridge.device.onConnected((info) => {
      dispatch(deviceConnected(info))
    })
    const unsubDisconnected = bridge.device.onDisconnected(() => {
      dispatch(deviceDisconnected())
    })
    const unsubBattery = bridge.device.onBatteryUpdate((info) => {
      dispatch(batteryUpdated(info))
    })
    const unsubError = bridge.device.onError((msg) => {
      dispatch(deviceError(msg))
    })

    return () => {
      unsubConnected()
      unsubDisconnected()
      unsubBattery()
      unsubError()
    }
  }, [dispatch])

  return {
    ...device,
    scan: () => dispatch(scanDevice()),
  }
}
