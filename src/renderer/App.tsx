import React, { useEffect, useState } from 'react'
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import Sidebar from './components/layout/Sidebar'
import TopBar from './components/layout/TopBar'
import StatusBar from './components/layout/StatusBar'
import DevicePage from './pages/DevicePage'
import DpiPage from './pages/DpiPage'
import ButtonsPage from './pages/ButtonsPage'
import MacrosPage from './pages/MacrosPage'
import ProfilesPage from './pages/ProfilesPage'
import DebugPage from './pages/DebugPage'
import PermissionsWizard from './components/ui/PermissionsWizard'
import { useDevice } from './hooks/useDevice'
import { fetchProfiles } from './store/profileSlice'
import { fetchMacros } from './store/macroSlice'
import type { AppDispatch } from './store/store'
import { bridge, invokeAndUnwrap } from './api/bridge'
import type { PermissionsStatus } from '../shared/types/ipc'
import { ConnectionState } from '../shared/types/device'

export default function App() {
  return (
    <HashRouter>
      <AppShell />
    </HashRouter>
  )
}

function AppShell() {
  const dispatch = useDispatch<AppDispatch>()
  const { connectionState } = useDevice()
  const [permissions, setPermissions] = useState<PermissionsStatus | null>(null)
  const [showPermWizard, setShowPermWizard] = useState(false)

  useEffect(() => {
    dispatch(fetchProfiles())
    dispatch(fetchMacros())

    invokeAndUnwrap<PermissionsStatus>(() => bridge.permissions.check() as any)
      .then((status) => {
        setPermissions(status)
        if (!status.udevRulesInstalled) {
          setShowPermWizard(true)
        }
      })
      .catch(() => {})
  }, [dispatch])

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-surface">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Navigate to="/device" replace />} />
            <Route path="/device" element={<DevicePage />} />
            <Route path="/dpi" element={<DpiPage />} />
            <Route path="/buttons" element={<ButtonsPage />} />
            <Route path="/macros" element={<MacrosPage />} />
            <Route path="/profiles" element={<ProfilesPage />} />
            <Route path="/debug" element={<DebugPage />} />
          </Routes>
        </main>
      </div>
      <StatusBar connectionState={connectionState} />
      {showPermWizard && permissions && (
        <PermissionsWizard
          status={permissions}
          onClose={() => setShowPermWizard(false)}
          onInstall={async () => {
            await invokeAndUnwrap(() => bridge.permissions.installUdev() as any)
            const updated = await invokeAndUnwrap<PermissionsStatus>(() => bridge.permissions.check() as any)
            setPermissions(updated)
            if (updated.udevRulesInstalled) setShowPermWizard(false)
          }}
        />
      )}
    </div>
  )
}
