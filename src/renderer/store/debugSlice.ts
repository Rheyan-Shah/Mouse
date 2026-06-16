import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { bridge, invokeAndUnwrap } from '../api/bridge'
import type { PacketEntry } from '../../shared/types/debug'

interface DebugState {
  packets: PacketEntry[]
  capturing: boolean
  filter: string
  selectedPacketId: string | null
}

const initialState: DebugState = {
  packets: [],
  capturing: true,
  filter: '',
  selectedPacketId: null,
}

export const fetchPackets = createAsyncThunk('debug/fetchPackets', async () => {
  return invokeAndUnwrap<PacketEntry[]>(() => bridge.debug.getPackets() as any)
})

export const clearLog = createAsyncThunk('debug/clearLog', async () => {
  await invokeAndUnwrap(() => bridge.debug.clearLog() as any)
})

export const replayPacket = createAsyncThunk('debug/replay', async (raw: number[]) => {
  await invokeAndUnwrap(() => bridge.debug.replayPacket({ raw }) as any)
})

const MAX_DISPLAY_PACKETS = 500

const debugSlice = createSlice({
  name: 'debug',
  initialState,
  reducers: {
    packetReceived(state, action: PayloadAction<PacketEntry>) {
      if (!state.capturing) return
      state.packets.push(action.payload)
      if (state.packets.length > MAX_DISPLAY_PACKETS) {
        state.packets.shift()
      }
    },
    setCapturing(state, action: PayloadAction<boolean>) {
      state.capturing = action.payload
    },
    setFilter(state, action: PayloadAction<string>) {
      state.filter = action.payload
    },
    selectPacket(state, action: PayloadAction<string | null>) {
      state.selectedPacketId = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPackets.fulfilled, (state, action) => {
        state.packets = action.payload.slice(-MAX_DISPLAY_PACKETS)
      })
      .addCase(clearLog.fulfilled, (state) => {
        state.packets = []
      })
  },
})

export const { packetReceived, setCapturing, setFilter, selectPacket } = debugSlice.actions
export default debugSlice.reducer
