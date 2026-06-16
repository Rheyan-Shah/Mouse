import React, { useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FixedSizeList as List } from 'react-window'
import type { RootState, AppDispatch } from '../store/store'
import { useDebugLog } from '../hooks/useDebugLog'
import { setFilter, selectPacket } from '../store/debugSlice'
import { PacketDirection } from '../../shared/types/debug'
import type { PacketEntry } from '../../shared/types/debug'

function hexDump(bytes: number[]): string {
  return bytes.map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ')
}

function PacketRow({ packet, isSelected, onClick }: {
  packet: PacketEntry
  isSelected: boolean
  onClick: () => void
}) {
  const isIn = packet.direction === PacketDirection.In

  return (
    <div
      className={`flex items-center gap-3 px-4 py-2 cursor-pointer text-xs font-mono border-b border-surface-300/50
        ${isSelected ? 'bg-accent/10 border-l-2 border-l-accent' : 'hover:bg-surface-200'}`}
      onClick={onClick}
    >
      <span className="text-gray-600 w-24 flex-shrink-0">
        {new Date(packet.timestamp).toLocaleTimeString('en', { hour12: false, fractionalSecondDigits: 3 })}
      </span>
      <span className={`w-6 flex-shrink-0 font-bold ${isIn ? 'text-status-green' : 'text-accent'}`}>
        {isIn ? '←' : '→'}
      </span>
      {packet.parsed && (
        <span className="text-gray-500 w-20 flex-shrink-0">
          f=0x{packet.parsed.featureIndex.toString(16).padStart(2, '0')}
          {' '}fn={packet.parsed.funcIndex}
        </span>
      )}
      <span className={`flex-1 truncate ${packet.parsed?.isError ? 'text-status-red' : 'text-gray-300'}`}>
        {hexDump(packet.raw)}
      </span>
      {packet.label && <span className="text-gray-500 truncate max-w-32">{packet.label}</span>}
    </div>
  )
}

function PacketDetail({ packet }: { packet: PacketEntry }) {
  const { parsed, raw } = packet

  return (
    <div className="space-y-3">
      <div>
        <p className="section-title">Raw Bytes</p>
        <div className="bg-surface-200 rounded-xl p-3 font-mono text-xs break-all text-gray-300">
          {hexDump(raw)}
        </div>
      </div>

      {parsed && (
        <div>
          <p className="section-title">Parsed HID++ 2.0</p>
          <div className="space-y-1">
            {[
              ['Report ID', `0x${parsed.reportId.toString(16).padStart(2, '0').toUpperCase()}`],
              ['Device Index', `0x${parsed.deviceIndex.toString(16).padStart(2, '0').toUpperCase()}`],
              ['Feature Index', `0x${parsed.featureIndex.toString(16).padStart(2, '0').toUpperCase()}`],
              ['Function Index', parsed.funcIndex.toString()],
              ['Software ID', `0x${parsed.softwareId.toString(16)}`],
              ['Parameters', hexDump(parsed.params.slice(0, 12))],
              ...(parsed.isError ? [['Error Code', `0x${parsed.errorCode?.toString(16).toUpperCase()}`]] : []),
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between text-xs py-1 border-b border-surface-300">
                <span className="text-gray-400">{label}</span>
                <span className={`font-mono ${parsed.isError ? 'text-status-red' : 'text-gray-200'}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default function DebugPage() {
  const dispatch = useDispatch<AppDispatch>()
  const { filteredPackets, capturing, filter, selectedPacketId, clearLog, setCapturing, replayPacket } =
    useDebugLog()
  const selectedPacket = filteredPackets.find((p) => p.id === selectedPacketId)
  const listRef = useRef<List>(null)
  const [autoScroll, setAutoScroll] = useState(true)

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const packet = filteredPackets[index]
    return (
      <div style={style}>
        <PacketRow
          packet={packet}
          isSelected={packet.id === selectedPacketId}
          onClick={() => dispatch(selectPacket(packet.id === selectedPacketId ? null : packet.id))}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full animate-fade-in">
      <div className="p-6 pb-3 flex-shrink-0">
        <h1 className="text-xl font-bold text-white mb-1">Debug Console</h1>
        <p className="text-gray-400 text-sm">Raw HID++ packet logger and inspector</p>
      </div>

      <div className="px-6 pb-3 flex items-center gap-3 flex-shrink-0">
        <input
          className="input-field flex-1 text-sm font-mono"
          placeholder="Filter packets (hex or label)…"
          value={filter}
          onChange={(e) => dispatch(setFilter(e.target.value))}
        />

        <button
          className={`text-xs px-3 py-1.5 rounded-xl border transition-colors ${
            capturing
              ? 'text-status-red border-status-red/30 bg-status-red/10 hover:bg-status-red/20'
              : 'text-status-green border-status-green/30 bg-status-green/10 hover:bg-status-green/20'
          }`}
          onClick={() => setCapturing(!capturing)}
        >
          {capturing ? '⏸ Pause' : '▶ Resume'}
        </button>

        <button className="btn-secondary text-xs py-1.5" onClick={() => clearLog()}>
          Clear
        </button>

        <button
          className={`text-xs px-3 py-1.5 rounded-xl border transition-colors ${
            autoScroll
              ? 'text-accent border-accent/30 bg-accent/10'
              : 'text-gray-500 border-surface-400'
          }`}
          onClick={() => setAutoScroll((v) => !v)}
        >
          Auto-scroll
        </button>
      </div>

      <div className="flex-1 flex overflow-hidden mx-6 mb-6 gap-4">
        <div className="flex-1 card p-0 overflow-hidden">
          <div className="flex items-center gap-3 px-4 py-2 border-b border-surface-300 text-xs text-gray-500 font-mono">
            <span className="w-24">Time</span>
            <span className="w-6">Dir</span>
            <span className="w-20">Feature</span>
            <span className="flex-1">Bytes</span>
          </div>
          {filteredPackets.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500 text-sm">
              {capturing ? 'Waiting for packets…' : 'Capture paused'}
            </div>
          ) : (
            <List
              ref={listRef}
              height={400}
              itemCount={filteredPackets.length}
              itemSize={36}
              width="100%"
            >
              {Row}
            </List>
          )}
        </div>

        {selectedPacket && (
          <div className="w-72 card overflow-y-auto">
            <p className="section-title">Packet Detail</p>
            <PacketDetail packet={selectedPacket} />
            <button
              className="btn-secondary text-xs w-full mt-4"
              onClick={() => replayPacket(selectedPacket.raw)}
            >
              Replay Packet
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
