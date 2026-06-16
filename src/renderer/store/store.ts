import { configureStore } from '@reduxjs/toolkit'
import deviceReducer from './deviceSlice'
import dpiReducer from './dpiSlice'
import pollingReducer from './pollingSlice'
import buttonReducer from './buttonSlice'
import macroReducer from './macroSlice'
import profileReducer from './profileSlice'
import debugReducer from './debugSlice'

export const store = configureStore({
  reducer: {
    device: deviceReducer,
    dpi: dpiReducer,
    polling: pollingReducer,
    buttons: buttonReducer,
    macros: macroReducer,
    profiles: profileReducer,
    debug: debugReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
