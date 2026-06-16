import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { bridge, invokeAndUnwrap } from '../api/bridge'
import type { Profile } from '../../shared/types/profile'

interface ProfileState {
  list: Profile[]
  activeProfileId: string | null
  autoSwitch: boolean
  loading: boolean
  error: string | null
}

const initialState: ProfileState = {
  list: [],
  activeProfileId: null,
  autoSwitch: false,
  loading: false,
  error: null,
}

export const fetchProfiles = createAsyncThunk('profiles/fetch', async () => {
  return invokeAndUnwrap<Profile[]>(() => bridge.profiles.list() as any)
})

export const saveProfile = createAsyncThunk('profiles/save', async (profile: Profile) => {
  await invokeAndUnwrap(() => bridge.profiles.save(profile) as any)
  return profile
})

export const deleteProfile = createAsyncThunk('profiles/delete', async (id: string) => {
  await invokeAndUnwrap(() => bridge.profiles.delete({ id }) as any)
  return id
})

export const setActiveProfile = createAsyncThunk('profiles/setActive', async (id: string) => {
  await invokeAndUnwrap(() => bridge.profiles.setActive({ id }) as any)
  return id
})

export const applyProfile = createAsyncThunk('profiles/apply', async (id: string) => {
  await invokeAndUnwrap(() => bridge.profiles.apply({ id }) as any)
  return id
})

const profileSlice = createSlice({
  name: 'profiles',
  initialState,
  reducers: {
    setAutoSwitch(state, action: PayloadAction<boolean>) {
      state.autoSwitch = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfiles.pending, (state) => { state.loading = true })
      .addCase(fetchProfiles.fulfilled, (state, action) => {
        state.loading = false
        state.list = action.payload
        const defaultProfile = action.payload.find((p) => p.isDefault)
        if (defaultProfile && !state.activeProfileId) {
          state.activeProfileId = defaultProfile.id
        }
      })
      .addCase(fetchProfiles.rejected, (state, action) => {
        state.loading = false
        state.error = action.error.message ?? 'Failed to fetch profiles'
      })
      .addCase(saveProfile.fulfilled, (state, action) => {
        const idx = state.list.findIndex((p) => p.id === action.payload.id)
        if (idx >= 0) state.list[idx] = action.payload
        else state.list.push(action.payload)
      })
      .addCase(deleteProfile.fulfilled, (state, action) => {
        state.list = state.list.filter((p) => p.id !== action.payload)
        if (state.activeProfileId === action.payload) {
          state.activeProfileId = state.list[0]?.id ?? null
        }
      })
      .addCase(setActiveProfile.fulfilled, (state, action) => {
        state.activeProfileId = action.payload
      })
  },
})

export const { setAutoSwitch } = profileSlice.actions
export default profileSlice.reducer
