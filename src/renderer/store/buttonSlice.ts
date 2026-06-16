import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { bridge, invokeAndUnwrap } from '../api/bridge'
import { ActionType, type ButtonId, type ButtonAction, type ButtonInfo } from '../../shared/types/buttons'

interface ButtonState {
  buttons: ButtonInfo[]
  loading: boolean
  dirty: boolean
  error: string | null
}

const initialState: ButtonState = {
  buttons: [],
  loading: false,
  dirty: false,
  error: null,
}

export const fetchButtons = createAsyncThunk('buttons/fetch', async () => {
  return invokeAndUnwrap<ButtonInfo[]>(() => bridge.buttons.getAll() as any)
})

export const setButtonAction = createAsyncThunk(
  'buttons/setAction',
  async (args: { buttonId: ButtonId; action: ButtonAction }) => {
    await invokeAndUnwrap(() => bridge.buttons.setAction(args) as any)
    return args
  },
)

export const resetAllButtons = createAsyncThunk('buttons/resetAll', async () => {
  await invokeAndUnwrap(() => bridge.buttons.resetAll() as any)
})

const buttonSlice = createSlice({
  name: 'buttons',
  initialState,
  reducers: {
    setLocalAction(state, action: PayloadAction<{ buttonId: ButtonId; action: ButtonAction }>) {
      const button = state.buttons.find((b) => b.id === action.payload.buttonId)
      if (button) {
        button.currentAction = action.payload.action
        state.dirty = true
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchButtons.pending, (state) => { state.loading = true })
      .addCase(fetchButtons.fulfilled, (state, action) => {
        state.loading = false
        state.buttons = action.payload
        state.dirty = false
      })
      .addCase(fetchButtons.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Failed to fetch buttons'
      })
      .addCase(setButtonAction.fulfilled, (state, action) => {
        const button = state.buttons.find((b) => b.id === action.payload.buttonId)
        if (button) {
          button.currentAction = action.payload.action
          state.dirty = false
        }
      })
      .addCase(resetAllButtons.fulfilled, (state) => {
        state.buttons.forEach((b) => { b.currentAction = { type: ActionType.Default } })
        state.dirty = false
      })
  },
})

export const { setLocalAction } = buttonSlice.actions
export default buttonSlice.reducer
