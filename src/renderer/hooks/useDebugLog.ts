import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { bridge } from '../api/bridge'
import { packetReceived, setCapturing, clearLog, fetchPackets, replayPacket } from '../store/debugSlice'
import type { RootState, AppDispatch } from '../store/store'

export function useDebugLog() {
  const dispatch = useDispatch<AppDispatch>()
  const debug = useSelector((state: RootState) => state.debug)

  useEffect(() => {
    dispatch(fetchPackets())

    const unsub = bridge.debug.onPacketLogged((packet) => {
      dispatch(packetReceived(packet))
    })

    return unsub
  }, [dispatch])

  return {
    ...debug,
    clearLog: () => dispatch(clearLog()),
    setCapturing: (capturing: boolean) => {
      dispatch(setCapturing(capturing))
      bridge.debug.setCapturing({ capturing })
    },
    replayPacket: (raw: number[]) => dispatch(replayPacket(raw)),
    filteredPackets: debug.filter
      ? debug.packets.filter((p) =>
          JSON.stringify(p.raw).includes(debug.filter) ||
          (p.label && p.label.includes(debug.filter)),
        )
      : debug.packets,
  }
}
