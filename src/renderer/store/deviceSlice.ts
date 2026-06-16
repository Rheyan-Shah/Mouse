import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { bridge, invokeAndUnwrap } from '../api/bridge'
import type { DeviceInfo, BatteryInfo } from '../../shared/types/device'
import { ConnectionState } from '../../shared/types/device'

interface DeviceState {
  info: DeviceInfo | null
  connectionState: ConnectionState
  loading: boolean
  error: string | null
}

const initialState: DeviceState = {
  info: null,
  connectionState: ConnectionState.Disconnected,
  loading: false,
  error: null,
}

export const scanDevice = createAsyncThunk('device/scan', async () => {
  return invokeAndUnwrap<DeviceInfo | null>(() => bridge.device.scan() as any)
})

export const getDeviceInfo = createAsyncThunk('device/getInfo', async () => {
  return invokeAndUnwrap<DeviceInfo | null>(() => bridge.device.getInfo() as any)
})

const deviceSlice = createSlice({
  name: 'device',
  initialState,
  reducers: {
    deviceConnected(state, action: PayloadAction<DeviceInfo>) {
      state.info = action.payload
      state.connectionState = ConnectionState.Connected
      state.error = null
    },
    deviceDisconnected(state) {
      state.info = null
      state.connectionState = ConnectionState.Disconnected
    },
    batteryUpdated(state, action: PayloadAction<BatteryInfo>) {
      if (state.info) {
        state.info.battery = action.payload
      }
    },
    deviceError(state, action: PayloadAction<string>) {
      state.error = action.payload
      state.connectionState = ConnectionState.Error
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(scanDevice.pending, (state) => {
        state.loading = true
        state.connectionState = ConnectionState.Connecting
      })
      .addCase(scanDevice.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload) {
          state.info = action.payload
          state.connectionState = ConnectionState.Connected
        } else {
          state.connectionState = ConnectionState.Disconnected
        }
      })
      .addCase(scanDevice.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Scan failed'
        state.connectionState = ConnectionState.Error
      })
  },
})

export const { deviceConnected, deviceDisconnected, batteryUpdated, deviceError } = deviceSlice.actions
export default deviceSlice.reducer
