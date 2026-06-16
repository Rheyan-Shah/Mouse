import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { bridge, invokeAndUnwrap } from '../api/bridge'
import { PollingRate } from '../../shared/types/polling'

interface PollingState {
  current: PollingRate
  supported: PollingRate[]
  loading: boolean
  error: string | null
}

const initialState: PollingState = {
  current: PollingRate.Hz1000,
  supported: [PollingRate.Hz125, PollingRate.Hz250, PollingRate.Hz500, PollingRate.Hz1000],
  loading: false,
  error: null,
}

export const fetchPollingRate = createAsyncThunk('polling/fetch', async () => {
  const [current, supported] = await Promise.all([
    invokeAndUnwrap<PollingRate | null>(() => bridge.polling.getRate() as any),
    invokeAndUnwrap<PollingRate[]>(() => bridge.polling.getSupported() as any),
  ])
  return { current, supported }
})

export const setPollingRate = createAsyncThunk('polling/set', async (rate: PollingRate) => {
  await invokeAndUnwrap(() => bridge.polling.setRate({ rate }) as any)
  return rate
})

const pollingSlice = createSlice({
  name: 'polling',
  initialState,
  reducers: {
    setCurrentRate(state, action: PayloadAction<PollingRate>) {
      state.current = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPollingRate.pending, (state) => { state.loading = true })
      .addCase(fetchPollingRate.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload.current) state.current = action.payload.current
        if (action.payload.supported.length > 0) state.supported = action.payload.supported
      })
      .addCase(fetchPollingRate.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Failed to fetch polling rate'
      })
      .addCase(setPollingRate.fulfilled, (state, action) => {
        state.current = action.payload
      })
  },
})

export const { setCurrentRate } = pollingSlice.actions
export default pollingSlice.reducer
