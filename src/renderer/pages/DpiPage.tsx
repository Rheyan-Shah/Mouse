import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import type { RootState, AppDispatch } from '../store/store'
import {
  updateStage,
  setActiveStage,
  addStage,
  removeStage,
  applyDpiStage,
  applyAllDpiStages,
} from '../store/dpiSlice'
import type { DpiStage } from '../../shared/types/dpi'
import { DPI_MIN, DPI_MAX } from '../../shared/constants/hidpp'

const DPI_PRESETS = [400, 800, 1200, 1600, 2400, 3200, 6400, 12000]

function DpiSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const pct = ((value - DPI_MIN) / (DPI_MAX - DPI_MIN)) * 100

  return (
    <div className="relative">
      <input
        type="range"
        min={DPI_MIN}
        max={DPI_MAX}
        step={50}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
        style={{
          background: `linear-gradient(to right, #00d4ff ${pct}%, #353b52 ${pct}%)`,
        }}
      />
      <div className="flex justify-between text-xs text-gray-600 mt-1">
        <span>{DPI_MIN}</span>
        <span>{DPI_MAX}</span>
      </div>
    </div>
  )
}

function StageCard({
  stage,
  isActive,
  onSelect,
  onDpiChange,
  onColorChange,
  onToggle,
  onRemove,
  canRemove,
}: {
  stage: DpiStage
  isActive: boolean
  onSelect: () => void
  onDpiChange: (dpi: number) => void
  onColorChange: (color: string) => void
  onToggle: () => void
  onRemove: () => void
  canRemove: boolean
}) {
  const [expanded, setExpanded] = useState(isActive)

  return (
    <div
      className={`card transition-all duration-200 cursor-pointer
        ${isActive ? 'border-accent/50 shadow-glow' : 'border-surface-300 hover:border-surface-400'}
        ${!stage.enabled ? 'opacity-50' : ''}`}
      onClick={() => { onSelect(); setExpanded(true) }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-3 h-3 rounded-full flex-shrink-0 border-2 border-black/20"
          style={{ backgroundColor: stage.color }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-white font-semibold font-mono">{stage.dpi.toLocaleString()} DPI</span>
            {isActive && (
              <span className="text-xs bg-accent/20 text-accent border border-accent/30 rounded-full px-2 py-0.5">Active</span>
            )}
          </div>
          <span className="text-xs text-gray-500">Stage {stage.index + 1}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="text-gray-500 hover:text-white p-1 rounded transition-colors"
            onClick={(e) => { e.stopPropagation(); onToggle() }}
            title={stage.enabled ? 'Disable stage' : 'Enable stage'}
          >
            {stage.enabled ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            )}
          </button>
          <button
            className="text-gray-600 hover:text-white p-1 rounded transition-colors"
            onClick={(e) => { e.stopPropagation(); setExpanded((v) => !v) }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}>
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4" onClick={(e) => e.stopPropagation()}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-gray-400">DPI Value</label>
              <input
                type="number"
                min={DPI_MIN}
                max={DPI_MAX}
                step={50}
                value={stage.dpi}
                onChange={(e) => onDpiChange(Math.max(DPI_MIN, Math.min(DPI_MAX, Number(e.target.value))))}
                className="input-field w-24 text-right text-sm py-1"
              />
            </div>
            <DpiSlider value={stage.dpi} onChange={onDpiChange} />
          </div>

          <div>
            <label className="text-xs text-gray-400 block mb-2">Presets</label>
            <div className="flex flex-wrap gap-2">
              {DPI_PRESETS.map((p) => (
                <button
                  key={p}
                  className={`text-xs px-2.5 py-1 rounded-lg transition-colors border
                    ${stage.dpi === p
                      ? 'bg-accent/20 text-accent border-accent/40'
                      : 'bg-surface-300 text-gray-400 border-surface-400 hover:text-white'}`}
                  onClick={() => onDpiChange(p)}
                >
                  {p >= 1000 ? `${p / 1000}K` : p}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs text-gray-400">Color</label>
            <input
              type="color"
              value={stage.color}
              onChange={(e) => onColorChange(e.target.value)}
              className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
            />
            <span className="text-xs text-gray-500 font-mono">{stage.color}</span>
          </div>

          {canRemove && (
            <button className="btn-danger text-xs w-full" onClick={onRemove}>
              Remove Stage
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default function DpiPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { stages, activeStageIndex, pendingApply, loading } = useSelector((state: RootState) => state.dpi)
  const isConnected = useSelector((state: RootState) => state.device.connectionState === 'connected')

  const handleDpiChange = (index: number, dpi: number) => {
    dispatch(updateStage({ index, updates: { dpi } }))
  }

  const handleColorChange = (index: number, color: string) => {
    dispatch(updateStage({ index, updates: { color } }))
  }

  const handleToggle = (index: number) => {
    dispatch(updateStage({ index, updates: { enabled: !stages[index].enabled } }))
  }

  const handleApply = async () => {
    const activeStage = stages[activeStageIndex]
    if (activeStage && isConnected) {
      await dispatch(applyDpiStage({ stageIndex: activeStageIndex, dpi: activeStage.dpi }))
    }
  }

  return (
    <div className="p-6 max-w-2xl animate-fade-in">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">DPI Stages</h1>
          <p className="text-gray-400 text-sm">Configure up to 5 DPI stages for quick switching</p>
        </div>
        <div className="flex gap-2">
          {stages.length < 5 && (
            <button className="btn-secondary text-sm" onClick={() => dispatch(addStage())}>
              + Add Stage
            </button>
          )}
          <button
            className="btn-primary text-sm"
            onClick={handleApply}
            disabled={!isConnected || loading}
          >
            {loading ? 'Applying…' : 'Apply to Mouse'}
          </button>
        </div>
      </div>

      {!isConnected && (
        <div className="card mb-4 border-status-yellow/30 bg-status-yellow/5">
          <p className="text-status-yellow text-sm">
            ⚠️ Device not connected. DPI changes will be saved but not applied to the mouse.
          </p>
        </div>
      )}

      {pendingApply && isConnected && (
        <div className="card mb-4 border-accent/30 bg-accent/5">
          <p className="text-accent text-sm">
            Unsaved changes — click "Apply to Mouse" to write to device.
          </p>
        </div>
      )}

      <div className="space-y-3">
        {stages.map((stage, i) => (
          <StageCard
            key={i}
            stage={stage}
            isActive={i === activeStageIndex}
            onSelect={() => dispatch(setActiveStage(i))}
            onDpiChange={(dpi) => handleDpiChange(i, dpi)}
            onColorChange={(color) => handleColorChange(i, color)}
            onToggle={() => handleToggle(i)}
            onRemove={() => dispatch(removeStage(i))}
            canRemove={stages.length > 1}
          />
        ))}
      </div>
    </div>
  )
}
