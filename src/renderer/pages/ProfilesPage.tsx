import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { v4 as uuidv4 } from 'uuid'
import type { RootState, AppDispatch } from '../store/store'
import {
  fetchProfiles,
  saveProfile,
  deleteProfile,
  setActiveProfile,
  applyProfile,
  setAutoSwitch,
} from '../store/profileSlice'
import type { Profile } from '../../shared/types/profile'
import { PollingRate } from '../../shared/types/polling'
import { DEFAULT_DPI_STAGES } from '../../shared/constants/defaults'
import { ConnectionState } from '../../shared/types/device'

function ProfileCard({
  profile,
  isActive,
  onActivate,
  onApply,
  onDelete,
}: {
  profile: Profile
  isActive: boolean
  onActivate: () => void
  onApply: () => void
  onDelete: () => void
}) {
  const activeDpi = profile.dpiStages.find((s) => s.active && s.enabled)

  return (
    <div className={`card-hover ${isActive ? 'border-accent/50' : ''}`}>
      <div className="flex items-start gap-3">
        <div className={`w-2 h-full min-h-8 rounded-full flex-shrink-0 mt-1 ${isActive ? 'bg-accent' : 'bg-surface-400'}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-white font-medium">{profile.name}</p>
            {isActive && (
              <span className="text-xs bg-accent/20 text-accent border border-accent/30 rounded-full px-2 py-0.5">Active</span>
            )}
            {profile.isDefault && (
              <span className="text-xs text-gray-500 border border-surface-400 rounded-full px-2 py-0.5">Default</span>
            )}
          </div>
          <div className="flex items-center gap-3 mt-1">
            {activeDpi && (
              <span className="text-xs text-gray-500">
                <span className="text-accent font-mono">{activeDpi.dpi}</span> DPI
              </span>
            )}
            <span className="text-xs text-gray-500">
              <span className="text-accent font-mono">{profile.pollingRate}</span> Hz
            </span>
            {profile.processRules.length > 0 && (
              <span className="text-xs text-gray-500">{profile.processRules.length} auto-switch rules</span>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          {!isActive && (
            <button className="btn-secondary text-xs py-1 px-3" onClick={onActivate}>Select</button>
          )}
          <button className="btn-primary text-xs py-1 px-3" onClick={onApply}>Apply</button>
          {!profile.isDefault && (
            <button className="btn-danger text-xs py-1 px-3" onClick={onDelete}>Delete</button>
          )}
        </div>
      </div>
    </div>
  )
}

export default function ProfilesPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { list, activeProfileId, autoSwitch, loading } = useSelector((state: RootState) => state.profiles)
  const isConnected = useSelector(
    (state: RootState) => state.device.connectionState === ConnectionState.Connected,
  )

  useEffect(() => {
    dispatch(fetchProfiles())
  }, [dispatch])

  const handleCreate = () => {
    const now = new Date().toISOString()
    const profile: Profile = {
      id: uuidv4(),
      name: `Profile ${list.length + 1}`,
      dpiStages: DEFAULT_DPI_STAGES,
      pollingRate: PollingRate.Hz1000,
      buttonAssignments: {},
      processRules: [],
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    }
    dispatch(saveProfile(profile))
  }

  return (
    <div className="p-6 max-w-2xl animate-fade-in">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Profiles</h1>
          <p className="text-gray-400 text-sm">Manage DPI, polling rate, and button configurations</p>
        </div>
        <button className="btn-primary text-sm" onClick={handleCreate}>+ New Profile</button>
      </div>

      <div className="card mb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-white text-sm font-medium">Auto-switch profiles</p>
            <p className="text-gray-500 text-xs mt-0.5">Automatically switch based on the active application</p>
          </div>
          <button
            className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${autoSwitch ? 'bg-accent' : 'bg-surface-400'}`}
            onClick={() => dispatch(setAutoSwitch(!autoSwitch))}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${autoSwitch ? 'translate-x-7' : 'translate-x-1'}`}
            />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center text-gray-500 py-12">Loading profiles…</div>
      ) : (
        <div className="space-y-3">
          {list.map((profile) => (
            <ProfileCard
              key={profile.id}
              profile={profile}
              isActive={profile.id === activeProfileId}
              onActivate={() => dispatch(setActiveProfile(profile.id))}
              onApply={() => dispatch(applyProfile(profile.id))}
              onDelete={() => dispatch(deleteProfile(profile.id))}
            />
          ))}
          {list.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-gray-400">No profiles yet. Create one to get started.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
