import React from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../store/store'
import { ConnectionState } from '../../../shared/types/device'
import { BatteryStatus } from '../../../shared/types/device'

interface Props {
  connectionState: ConnectionState
}

function BatteryIcon({ level, status }: { level: number; status: BatteryStatus }) {
  const isCharging = status === BatteryStatus.Recharging || status === BatteryStatus.Charging
  const color = level > 40 ? 'text-status-green' : level > 20 ? 'text-status-yellow' : 'text-status-red'

  return (
    <span className={`flex items-center gap-1 ${color} text-xs font-mono`}>
      {isCharging && '⚡'}
      {level}%
    </span>
  )
}

export default function StatusBar({ connectionState }: Props) {
  const { info } = useSelector((state: RootState) => state.device)
  const { current: pollingRate } = useSelector((state: RootState) => state.polling)
  const { stages, activeStageIndex } = useSelector((state: RootState) => state.dpi)

  const activeDpi = stages[activeStageIndex]
  const isConnected = connectionState === ConnectionState.Connected

  return (
    <footer className="h-7 flex items-center px-4 gap-4 bg-surface-100 border-t border-surface-300 flex-shrink-0">
      <div className={`flex items-center gap-1.5 text-xs ${isConnected ? 'text-status-green' : 'text-gray-500'}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-status-green' : 'bg-gray-600'}`} />
        {isConnected ? 'Connected' : 'Disconnected'}
      </div>

      {isConnected && info && (
        <>
          <span className="text-gray-600">|</span>

          {info.battery && (
            <BatteryIcon level={info.battery.level} status={info.battery.status} />
          )}

          {activeDpi && (
            <span className="text-xs text-gray-400 font-mono">
              <span className="text-accent">{activeDpi.dpi}</span> DPI
            </span>
          )}

          <span className="text-xs text-gray-400 font-mono">
            <span className="text-accent">{pollingRate}</span> Hz
          </span>

          {info.firmware && (
            <span className="text-xs text-gray-600 font-mono">
              FW {info.firmware.version}
            </span>
          )}
        </>
      )}

      <div className="flex-1" />
      <span className="text-xs text-gray-600">G304 Manager</span>
    </footer>
  )
}
