import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { v4 as uuidv4 } from 'uuid'
import type { RootState, AppDispatch } from '../store/store'
import { fetchMacros, saveMacro, deleteMacro, setEditingMacro, removeEditingEvent } from '../store/macroSlice'
import type { MacroDefinition } from '../../shared/types/macro'
import { MacroRepeatMode, MacroEventType } from '../../shared/types/macro'

function MacroCard({
  macro,
  onEdit,
  onDelete,
}: {
  macro: MacroDefinition
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <div className="card-hover flex items-center gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-white font-medium truncate">{macro.name}</p>
        <p className="text-xs text-gray-500 mt-0.5">
          {macro.events.length} events · {macro.repeatMode}
        </p>
      </div>
      <div className="flex gap-2">
        <button className="btn-secondary text-xs py-1 px-3" onClick={onEdit}>Edit</button>
        <button className="btn-danger text-xs py-1 px-3" onClick={onDelete}>Delete</button>
      </div>
    </div>
  )
}

function MacroEditor({ macro, onSave, onCancel }: {
  macro: MacroDefinition
  onSave: (m: MacroDefinition) => void
  onCancel: () => void
}) {
  const [name, setName] = useState(macro.name)
  const [repeatMode, setRepeatMode] = useState(macro.repeatMode)
  const [repeatCount, setRepeatCount] = useState(macro.repeatCount)

  const EVENT_TYPE_LABELS: Record<string, string> = {
    [MacroEventType.KeyDown]: '↓ Key Down',
    [MacroEventType.KeyUp]: '↑ Key Up',
    [MacroEventType.MouseButtonDown]: '↓ Mouse Button',
    [MacroEventType.MouseButtonUp]: '↑ Mouse Button',
    [MacroEventType.MouseMove]: '↔ Mouse Move',
    [MacroEventType.MouseScroll]: '↕ Scroll',
    [MacroEventType.Delay]: '⏱ Delay',
  }

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-3">
        <input
          className="input-field flex-1 text-sm"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Macro name"
        />
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <label className="text-xs text-gray-400 block mb-1">Repeat Mode</label>
          <select
            className="input-field w-full text-sm"
            value={repeatMode}
            onChange={(e) => setRepeatMode(e.target.value as MacroRepeatMode)}
          >
            <option value={MacroRepeatMode.Once}>Once</option>
            <option value={MacroRepeatMode.Times}>N Times</option>
            <option value={MacroRepeatMode.WhileHeld}>While Held</option>
            <option value={MacroRepeatMode.Toggle}>Toggle</option>
          </select>
        </div>
        {repeatMode === MacroRepeatMode.Times && (
          <div>
            <label className="text-xs text-gray-400 block mb-1">Count</label>
            <input
              type="number"
              min={1}
              max={100}
              className="input-field w-20 text-sm"
              value={repeatCount}
              onChange={(e) => setRepeatCount(Number(e.target.value))}
            />
          </div>
        )}
      </div>

      <div>
        <p className="section-title">Events ({macro.events.length})</p>
        {macro.events.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No events recorded yet</p>
        ) : (
          <div className="space-y-1 max-h-64 overflow-y-auto">
            {macro.events.map((event, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-2 bg-surface-200 rounded-xl">
                <span className="text-xs text-gray-400 w-6">{i + 1}</span>
                <span className="text-xs text-accent">{EVENT_TYPE_LABELS[event.type] ?? event.type}</span>
                {'delayMs' in event && (
                  <span className="text-xs text-gray-500 ml-auto">{event.delayMs}ms</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 justify-end">
        <button className="btn-secondary text-sm" onClick={onCancel}>Cancel</button>
        <button
          className="btn-primary text-sm"
          onClick={() => onSave({ ...macro, name, repeatMode, repeatCount })}
        >
          Save Macro
        </button>
      </div>
    </div>
  )
}

export default function MacrosPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { list, editingMacro, loading } = useSelector((state: RootState) => state.macros)
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    dispatch(fetchMacros())
  }, [dispatch])

  const handleCreate = () => {
    const now = new Date().toISOString()
    const newMacro: MacroDefinition = {
      id: uuidv4(),
      name: 'New Macro',
      events: [],
      repeatMode: MacroRepeatMode.Once,
      repeatCount: 1,
      createdAt: now,
      updatedAt: now,
    }
    dispatch(setEditingMacro(newMacro))
    setCreating(true)
  }

  const handleSave = (macro: MacroDefinition) => {
    dispatch(saveMacro(macro))
    dispatch(setEditingMacro(null))
    setCreating(false)
  }

  const handleCancel = () => {
    dispatch(setEditingMacro(null))
    setCreating(false)
  }

  return (
    <div className="p-6 max-w-2xl animate-fade-in">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-white mb-1">Macros</h1>
          <p className="text-gray-400 text-sm">Create and manage keyboard/mouse macros</p>
        </div>
        {!editingMacro && (
          <button className="btn-primary text-sm" onClick={handleCreate}>+ New Macro</button>
        )}
      </div>

      {editingMacro && (
        <div className="mb-6">
          <MacroEditor macro={editingMacro} onSave={handleSave} onCancel={handleCancel} />
        </div>
      )}

      {loading ? (
        <div className="text-center text-gray-500 py-12">Loading macros…</div>
      ) : list.length === 0 && !editingMacro ? (
        <div className="card text-center py-12">
          <p className="text-gray-400 mb-2">No macros yet</p>
          <p className="text-gray-600 text-sm">Create a macro and assign it to a mouse button</p>
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((macro) => (
            <MacroCard
              key={macro.id}
              macro={macro}
              onEdit={() => dispatch(setEditingMacro(macro))}
              onDelete={() => dispatch(deleteMacro(macro.id))}
            />
          ))}
        </div>
      )}
    </div>
  )
}
