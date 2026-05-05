import React from 'react'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import FilesPage from './pages/FilesPage'
import EmployeesPage from './pages/EmployeesPage'
import AuditPage from './pages/AuditPage'
import SettingsPage from './pages/SettingsPage'
import KioskPage from './pages/KioskPage'
import Sidebar from './layout/Sidebar'
import { useAuthStore } from './store/authStore'

function App() {
  const { token } = useAuthStore()
  const [activeModule, setActiveModule] = React.useState('dashboard')

  if (!token) {
    return <LoginPage />
  }

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <Dashboard />
      case 'files': return <FilesPage />
      case 'employees': return <EmployeesPage />
      case 'audit': return <AuditPage />
      case 'settings': return <SettingsPage />
      case 'kiosk': return <KioskPage />
      default: return <Dashboard />
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-outfit">
      <Sidebar activeModule={activeModule} onModuleChange={setActiveModule} />
      
      <main className="flex-1 ml-64 p-8 min-h-screen overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {renderModule()}
        </div>
      </main>
    </div>
  )
}


export default App
