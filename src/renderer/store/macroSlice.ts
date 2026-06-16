import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { bridge, invokeAndUnwrap } from '../api/bridge'
import type { MacroDefinition, MacroEvent } from '../../shared/types/macro'
import { MacroRepeatMode } from '../../shared/types/macro'

interface MacroState {
  list: MacroDefinition[]
  recording: boolean
  recordingEvents: MacroEvent[]
  editingMacro: MacroDefinition | null
  loading: boolean
  error: string | null
}

const initialState: MacroState = {
  list: [],
  recording: false,
  recordingEvents: [],
  editingMacro: null,
  loading: false,
  error: null,
}

export const fetchMacros = createAsyncThunk('macros/fetch', async () => {
  return invokeAndUnwrap<MacroDefinition[]>(() => bridge.macros.list() as any)
})

export const saveMacro = createAsyncThunk('macros/save', async (macro: MacroDefinition) => {
  await invokeAndUnwrap(() => bridge.macros.save(macro) as any)
  return macro
})

export const deleteMacro = createAsyncThunk('macros/delete', async (id: string) => {
  await invokeAndUnwrap(() => bridge.macros.delete({ id }) as any)
  return id
})

const macroSlice = createSlice({
  name: 'macros',
  initialState,
  reducers: {
    startRecording(state) {
      state.recording = true
      state.recordingEvents = []
    },
    stopRecording(state) {
      state.recording = false
    },
    addRecordedEvent(state, action: PayloadAction<MacroEvent>) {
      state.recordingEvents.push(action.payload)
    },
    clearRecording(state) {
      state.recordingEvents = []
    },
    setEditingMacro(state, action: PayloadAction<MacroDefinition | null>) {
      state.editingMacro = action.payload
    },
    updateEditingEvent(state, action: PayloadAction<{ index: number; event: MacroEvent }>) {
      if (state.editingMacro) {
        state.editingMacro.events[action.payload.index] = action.payload.event
      }
    },
    removeEditingEvent(state, action: PayloadAction<number>) {
      state.editingMacro?.events.splice(action.payload, 1)
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMacros.pending, (state) => { state.loading = true })
      .addCase(fetchMacros.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
      })
      .addCase(fetchMacros.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Failed to fetch macros'
      })
      .addCase(saveMacro.fulfilled, (state, action) => {
        const idx = state.list.findIndex((m) => m.id === action.payload.id)
        if (idx >= 0) {
          state.list[idx] = action.payload
        } else {
          state.list.push(action.payload)
        }
      })
      .addCase(deleteMacro.fulfilled, (state, action) => {
        state.list = state.list.filter((m) => m.id !== action.payload)
      })
  },
})

export const {
  startRecording,
  stopRecording,
  addRecordedEvent,
  clearRecording,
  setEditingMacro,
  updateEditingEvent,
  removeEditingEvent,
} = macroSlice.actions
export default macroSlice.reducer
