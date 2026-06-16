import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '../store/store'
import { fetchButtons, setButtonAction as setButtonActionThunk } from '../store/buttonSlice'
import { ButtonId, BUTTON_LABELS, ActionType, type ButtonAction } from '../../shared/types/buttons'
import { ConnectionState } from '../../shared/types/device'

const BUTTON_POSITIONS: Record<ButtonId, { x: number; y: number; w: number; h: number; label: string }> = {
  [ButtonId.Left]: { x: 20, y: 30, w: 90, h: 80, label: 'L' },
  [ButtonId.Right]: { x: 130, y: 30, w: 90, h: 80, label: 'R' },
  [ButtonId.Middle]: { x: 110, y: 30, w: 20, h: 60, label: 'M' },
  [ButtonId.SideBack]: { x: 20, y: 120, w: 50, h: 30, label: '←' },
  [ButtonId.SideForward]: { x: 20, y: 155, w: 50, h: 30, label: '→' },
  [ButtonId.DpiCycle]: { x: 112, y: 170, w: 16, h: 16, label: '⦿' },
}

const ACTION_LABELS: Record<ActionType, string> = {
  [ActionType.Default]: 'Default',
  [ActionType.Keystroke]: 'Keystroke',
  [ActionType.MediaControl]: 'Media Control',
  [ActionType.Macro]: 'Macro',
  [ActionType.ShellCommand]: 'Shell Command',
  [ActionType.LaunchApp]: 'Launch App',
  [ActionType.Disable]: 'Disabled',
  [ActionType.DpiShift]: 'DPI Shift',
  [ActionType.DpiCycle]: 'DPI Cycle',
  [ActionType.ProfileCycle]: 'Profile Cycle',
}

function MouseDiagram({
  selected,
  onSelect,
}: {
  selected: ButtonId | null
  onSelect: (id: ButtonId) => void
}) {
  return (
    <div className="flex justify-center">
      <svg viewBox="0 0 240 340" className="w-48 select-none">
        <defs>
          <linearGradient id="mouseBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2a2f45" />
            <stop offset="100%" stopColor="#1a1d27" />
          </linearGradient>
        </defs>
        <path
          d="M60 10 Q120 0 180 10 L195 200 Q190 310 120 320 Q50 310 45 200 Z"
          fill="url(#mouseBody)"
          stroke="#353b52"
          strokeWidth="2"
        />
        <line x1="120" y1="10" x2="120" y2="130" stroke="#353b52" strokeWidth="1.5" />
        <rect x="108" y="25" width="24" height="55" rx="12" fill="#1a1d27" stroke="#00d4ff" strokeWidth="1.5" opacity="0.6" />

        {(Object.entries(BUTTON_POSITIONS) as [ButtonId, typeof BUTTON_POSITIONS[ButtonId]][]).map(([id, pos]) => (
          <rect
            key={id}
            x={pos.x}
            y={pos.y}
            width={pos.w}
            height={pos.h}
            rx={6}
            fill={selected === id ? 'rgba(0,212,255,0.25)' : 'transparent'}
            stroke={selected === id ? '#00d4ff' : 'transparent'}
            strokeWidth={1.5}
            className="cursor-pointer transition-all"
            onClick={() => onSelect(id)}
          />
        ))}

        {(Object.entries(BUTTON_POSITIONS) as [ButtonId, typeof BUTTON_POSITIONS[ButtonId]][]).map(([id, pos]) => (
          <text
            key={`lbl-${id}`}
            x={pos.x + pos.w / 2}
            y={pos.y + pos.h / 2 + 1}
            textAnchor="middle"
            dominantBaseline="middle"
            fill={selected === id ? '#00d4ff' : '#6b7280'}
            fontSize={id === ButtonId.DpiCycle ? '10' : '12'}
            className="pointer-events-none"
          >
            {pos.label}
          </text>
        ))}
      </svg>
    </div>
  )
}

export default function ButtonsPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { buttons, loading } = useSelector((state: RootState) => state.buttons)
  const isConnected = useSelector(
    (state: RootState) => state.device.connectionState === ConnectionState.Connected,
  )
  const [selectedButton, setSelectedButton] = useState<ButtonId | null>(null)
  const [selectedAction, setSelectedAction] = useState<ActionType>(ActionType.Default)

  useEffect(() => {
    if (isConnected) dispatch(fetchButtons())
  }, [isConnected, dispatch])

  const currentButton = buttons.find((b) => b.id === selectedButton)

  const handleApply = () => {
    if (!selectedButton) return
    const action: ButtonAction = { type: selectedAction } as ButtonAction
    dispatch(setButtonActionThunk({ buttonId: selectedButton, action }))
  }

  return (
    <div className="p-6 animate-fade-in">
      <h1 className="text-xl font-bold text-white mb-1">Button Remapping</h1>
      <p className="text-gray-400 text-sm mb-6">Click a button on the mouse diagram to remap it</p>

      {!isConnected && (
        <div className="card mb-4 border-status-yellow/30 bg-status-yellow/5">
          <p className="text-status-yellow text-sm">⚠️ Device not connected. Connect your G304/G305 to remap buttons.</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-6 max-w-3xl">
        <div className="card">
          <p className="section-title">Mouse Buttons</p>
          <MouseDiagram selected={selectedButton} onSelect={setSelectedButton} />
          <div className="mt-4 space-y-1">
            {(Object.values(ButtonId) as ButtonId[]).map((id) => (
              <button
                key={id}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors
                  ${selectedButton === id
                    ? 'bg-accent/15 text-accent'
                    : 'text-gray-400 hover:text-white hover:bg-surface-300'}`}
                onClick={() => setSelectedButton(id)}
              >
                {BUTTON_LABELS[id]}
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <p className="section-title">
            {selectedButton ? `Action for: ${BUTTON_LABELS[selectedButton]}` : 'Select a button'}
          </p>

          {selectedButton ? (
            <div className="space-y-3">
              <div className="space-y-1">
                {(Object.values(ActionType) as ActionType[]).map((type) => (
                  <button
                    key={type}
                    className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors
                      ${selectedAction === type
                        ? 'bg-accent/15 text-accent border border-accent/30'
                        : 'text-gray-400 hover:text-white hover:bg-surface-300'}`}
                    onClick={() => setSelectedAction(type)}
                  >
                    {ACTION_LABELS[type]}
                  </button>
                ))}
              </div>

              {selectedAction === ActionType.Keystroke && (
                <div className="card bg-surface-200">
                  <p className="text-xs text-gray-400 mb-2">Press a key combination</p>
                  <input
                    className="input-field w-full text-sm"
                    placeholder="e.g. Ctrl+C"
                    readOnly
                    onKeyDown={(e) => {
                      e.preventDefault()
                    }}
                  />
                </div>
              )}

              {selectedAction === ActionType.ShellCommand && (
                <input className="input-field w-full text-sm" placeholder="e.g. notify-send 'Hello'" />
              )}

              <button
                className="btn-primary w-full text-sm"
                onClick={handleApply}
                disabled={!isConnected || loading}
              >
                Apply to Mouse
              </button>
            </div>
          ) : (
            <p className="text-gray-500 text-sm text-center py-8">
              Click a button on the diagram or list to configure it
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
