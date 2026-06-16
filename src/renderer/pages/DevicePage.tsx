import React from 'react'
import { useDispatch } from 'react-redux'
import { useDevice } from '../hooks/useDevice'
import { scanDevice } from '../store/deviceSlice'
import type { AppDispatch } from '../store/store'
import { ConnectionState, BatteryStatus } from '../../shared/types/device'

function InfoRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-surface-300 last:border-0">
      <span className="text-gray-400 text-sm">{label}</span>
      <span className="text-white text-sm font-mono">{value}</span>
    </div>
  )
}

function BatteryBar({ level, status }: { level: number; status: BatteryStatus }) {
  const isCharging = status === BatteryStatus.Recharging || status === BatteryStatus.Charging
  const color = level > 40 ? 'bg-status-green' : level > 20 ? 'bg-status-yellow' : 'bg-status-red'

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-surface-300 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${level}%` }}
        />
      </div>
      <span className={`text-sm font-mono font-semibold ${level > 40 ? 'text-status-green' : level > 20 ? 'text-status-yellow' : 'text-status-red'}`}>
        {level}%{isCharging ? ' ⚡' : ''}
      </span>
    </div>
  )
}

export default function DevicePage() {
  const dispatch = useDispatch<AppDispatch>()
  const { info, connectionState, loading } = useDevice()
  const isConnected = connectionState === ConnectionState.Connected

  return (
    <div className="p-6 max-w-2xl animate-fade-in">
      <h1 className="text-xl font-bold text-white mb-1">Device</h1>
      <p className="text-gray-400 text-sm mb-6">Logitech G304 / G305 status and hardware info</p>

      {!isConnected ? (
        <div className="card flex flex-col items-center gap-4 py-12">
          <svg viewBox="0 0 24 24" fill="none" className="w-16 h-16 text-gray-600" stroke="currentColor" strokeWidth={1.25}>
            <path d="M12 2C8 2 6 6 6 10v8a2 2 0 002 2h8a2 2 0 002-2v-8c0-4-2-8-6-8z" strokeLinecap="round" />
            <circle cx="12" cy="8" r="1.5" fill="currentColor" stroke="none" />
          </svg>
          <div className="text-center">
            <p className="text-white font-medium">No device detected</p>
            <p className="text-gray-500 text-sm mt-1">Make sure the G304/G305 receiver is plugged in</p>
          </div>
          <button
            className="btn-primary"
            onClick={() => dispatch(scanDevice())}
            disabled={loading}
          >
            {loading ? 'Scanning…' : 'Scan for device'}
          </button>
        </div>
      ) : info ? (
        <div className="flex flex-col gap-4">
          <div className="card">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="w-8 h-8 text-accent" stroke="currentColor" strokeWidth={1.5}>
                  <path d="M12 2C8 2 6 6 6 10v8a2 2 0 002 2h8a2 2 0 002-2v-8c0-4-2-8-6-8z" strokeLinecap="round" />
                  <circle cx="12" cy="8" r="1.5" fill="currentColor" stroke="none" />
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">{info.productName}</h2>
                <p className="text-gray-400 text-sm">{info.manufacturer}</p>
                <span className="badge-connected mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-status-green" />
                  Connected ({info.connectionMode})
                </span>
              </div>
            </div>

            <InfoRow label="Vendor ID" value={`0x${info.vendorId.toString(16).padStart(4, '0').toUpperCase()}`} />
            <InfoRow label="Product ID" value={`0x${info.productId.toString(16).padStart(4, '0').toUpperCase()}`} />
            {info.serialNumber && <InfoRow label="Serial" value={info.serialNumber} />}
          </div>

          {info.battery && (
            <div className="card">
              <p className="section-title">Battery</p>
              <BatteryBar level={info.battery.level} status={info.battery.status} />
              <InfoRow label="Status" value={info.battery.status.replace(/_/g, ' ')} />
            </div>
          )}

          {info.firmware && (
            <div className="card">
              <p className="section-title">Firmware</p>
              <InfoRow label="Type" value={info.firmware.type} />
              <InfoRow label="Version" value={`${info.firmware.prefix} ${info.firmware.version}`} />
              <InfoRow label="Build" value={info.firmware.build} />
            </div>
          )}

          <div className="card">
            <p className="section-title">Capabilities</p>
            {[
              { label: 'DPI Control', enabled: info.capabilities.hasDpi },
              { label: 'Polling Rate', enabled: info.capabilities.hasPollingRate },
              { label: 'Button Remapping', enabled: info.capabilities.hasButtonRemap },
              { label: 'Battery Status', enabled: info.capabilities.hasBattery },
              { label: 'Firmware Info', enabled: info.capabilities.hasFirmwareInfo },
            ].map(({ label, enabled }) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-surface-300 last:border-0">
                <span className="text-gray-400 text-sm">{label}</span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${enabled ? 'text-status-green bg-status-green/10' : 'text-gray-500 bg-gray-500/10'}`}>
                  {enabled ? 'Supported' : 'Not available'}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
