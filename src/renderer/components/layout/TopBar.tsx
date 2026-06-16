import React from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../store/store'
import { ConnectionState } from '../../../shared/types/device'

export default function TopBar() {
  const { connectionState, info } = useSelector((state: RootState) => state.device)

  const isConnected = connectionState === ConnectionState.Connected

  return (
    <header
      className="h-9 flex items-center px-4 gap-3 bg-surface-100 border-b border-surface-300 flex-shrink-0"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div className="flex items-center gap-2" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-accent" stroke="currentColor" strokeWidth={2}>
          <path d="M12 2C8 2 6 6 6 10v8a2 2 0 002 2h8a2 2 0 002-2v-8c0-4-2-8-6-8z" strokeLinecap="round" />
        </svg>
        <span className="text-sm font-semibold text-white">G304 Manager</span>
      </div>

      <div className="flex-1" />

      <div
        className="flex items-center gap-2"
        style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        {isConnected && info ? (
          <span className="badge-connected">
            <span className="w-1.5 h-1.5 rounded-full bg-status-green animate-pulse-slow" />
            {info.productName}
          </span>
        ) : (
          <span className="badge-disconnected">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-500" />
            No device
          </span>
        )}
      </div>
    </header>
  )
}
