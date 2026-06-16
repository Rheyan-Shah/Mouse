import React, { useState } from 'react'
import type { PermissionsStatus } from '../../../shared/types/ipc'

interface Props {
  status: PermissionsStatus
  onClose: () => void
  onInstall: () => Promise<void>
}

export default function PermissionsWizard({ status, onClose, onInstall }: Props) {
  const [installing, setInstalling] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleInstall = async () => {
    setInstalling(true)
    setError(null)
    try {
      await onInstall()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setInstalling(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="card max-w-md w-full shadow-card animate-fade-in">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-status-yellow/20 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5 text-status-yellow">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </div>
          <div>
            <h2 className="text-white font-semibold">Device Permissions Required</h2>
            <p className="text-gray-400 text-sm mt-0.5">
              G304 Manager needs permission to access your mouse's HID interface.
            </p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          {[
            { label: 'udev rules installed', ok: status.udevRulesInstalled },
            { label: 'User in plugdev group', ok: status.inPlugdevGroup },
            { label: 'Device accessible', ok: status.canOpenDevice },
          ].map(({ label, ok }) => (
            <div key={label} className="flex items-center gap-2 text-sm">
              <span className={ok ? 'text-status-green' : 'text-status-red'}>
                {ok ? '✓' : '✗'}
              </span>
              <span className={ok ? 'text-gray-300' : 'text-gray-400'}>{label}</span>
            </div>
          ))}
        </div>

        <div className="bg-surface-200 rounded-xl p-3 mb-4">
          <p className="text-xs text-gray-400 mb-1">What this does:</p>
          <ul className="text-xs text-gray-500 space-y-1 list-disc list-inside">
            <li>Installs <code className="text-accent">/etc/udev/rules.d/99-g304-manager.rules</code></li>
            <li>Reloads udev rules</li>
            <li>Adds your user to the <code className="text-accent">plugdev</code> group</li>
          </ul>
          <p className="text-xs text-gray-600 mt-2">Requires administrator (sudo) password via PolicyKit.</p>
        </div>

        {error && (
          <div className="bg-status-red/10 border border-status-red/30 rounded-xl p-3 mb-4">
            <p className="text-status-red text-xs">{error}</p>
          </div>
        )}

        <div className="flex gap-2 justify-end">
          <button className="btn-secondary text-sm" onClick={onClose}>Skip for now</button>
          <button
            className="btn-primary text-sm"
            onClick={handleInstall}
            disabled={installing}
          >
            {installing ? 'Installing…' : 'Install & Grant Access'}
          </button>
        </div>
      </div>
    </div>
  )
}
