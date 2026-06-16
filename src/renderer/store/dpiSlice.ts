import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { bridge, invokeAndUnwrap } from '../api/bridge'
import type { DpiStage } from '../../shared/types/dpi'
import { DEFAULT_DPI_STAGES } from '../../shared/constants/defaults'

interface DpiState {
  stages: DpiStage[]
  activeStageIndex: number
  pendingApply: boolean
  loading: boolean
  error: string | null
}

const initialState: DpiState = {
  stages: DEFAULT_DPI_STAGES,
  activeStageIndex: 1,
  pendingApply: false,
  loading: false,
  error: null,
}

export const fetchDpiStages = createAsyncThunk('dpi/fetchStages', async () => {
  return invokeAndUnwrap<DpiStage[]>(() => bridge.dpi.getStages() as any)
})

export const applyDpiStage = createAsyncThunk(
  'dpi/applyStage',
  async (args: { stageIndex: number; dpi: number }) => {
    await invokeAndUnwrap(() => bridge.dpi.setStage(args) as any)
    return args
  },
)

export const applyAllDpiStages = createAsyncThunk('dpi/applyAll', async (stages: DpiStage[]) => {
  await invokeAndUnwrap(() => bridge.dpi.applyAll(stages) as any)
  return stages
})

const dpiSlice = createSlice({
  name: 'dpi',
  initialState,
  reducers: {
    updateStage(state, action: PayloadAction<{ index: number; updates: Partial<DpiStage> }>) {
      const stage = state.stages[action.payload.index]
      if (stage) {
        Object.assign(stage, action.payload.updates)
        state.pendingApply = true
      }
    },
    setActiveStage(state, action: PayloadAction<number>) {
      state.activeStageIndex = action.payload
      state.stages.forEach((s, i) => {
        s.active = i === action.payload
      })
    },
    addStage(state) {
      if (state.stages.length >= 5) return
      state.stages.push({
        index: state.stages.length,
        dpi: 1600,
        color: '#888888',
        active: false,
        enabled: true,
      })
      state.pendingApply = true
    },
    removeStage(state, action: PayloadAction<number>) {
      if (state.stages.length <= 1) return
      state.stages.splice(action.payload, 1)
      state.stages.forEach((s, i) => { s.index = i })
      state.pendingApply = true
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDpiStages.pending, (state) => { state.loading = true })
      .addCase(fetchDpiStages.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload.length > 0) {
          state.stages = action.payload
          const activeIdx = action.payload.findIndex((s) => s.active)
          if (activeIdx >= 0) state.activeStageIndex = activeIdx
        }
        state.pendingApply = false
      })
      .addCase(fetchDpiStages.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Failed to fetch DPI'
      })
      .addCase(applyDpiStage.pending, (state) => { state.pendingApply = true })
      .addCase(applyDpiStage.fulfilled, (state) => { state.pendingApply = false })
      .addCase(applyAllDpiStages.fulfilled, (state) => { state.pendingApply = false })
  },
})

export const { updateStage, setActiveStage, addStage, removeStage } = dpiSlice.actions
export default dpiSlice.reducer
