import React from 'react'
import { 
  FolderOpen, 
  LayoutDashboard, 
  Users, 
  Shield, 
  Settings, 
  LogOut, 
  Bell,
  Search,
  FileText,
  UserCheck
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export default function Sidebar({ activeModule, onModuleChange }) {
  const { user, logout } = useAuthStore()

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['*'] },
    { id: 'files', label: 'Explorador', icon: FolderOpen, roles: ['*'] },
    { id: 'employees', label: 'Colaboradores', icon: Users, roles: ['Admin', 'RH', 'Gestor', 'SESMT'] },
    { id: 'audit', label: 'Relatórios', icon: FileText, roles: ['Admin', 'Jurídico'] },
    { id: 'settings', label: 'Configurações', icon: Settings, roles: ['Admin'] },
    { id: 'kiosk', label: 'Atendimento Kiosk', icon: UserCheck, roles: ['Admin', 'SESMT', 'RH'] },
  ]

  const visibleMenuItems = menuItems.filter(item => 
    item.roles.includes('*') || item.roles.includes(user?.role)
  )

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 border-right border-slate-800 flex flex-col z-50 transition-all duration-300">
      {/* Brand */}
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
          <Shield className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-white font-bold text-lg leading-tight">BridgeDoc</h1>
          <p className="text-indigo-400 text-[10px] uppercase font-bold tracking-widest">Legal SGED</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {visibleMenuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onModuleChange(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all relative group ${
              activeModule === item.id
                ? 'bg-indigo-600/10 text-indigo-400'
                : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <item.icon size={20} />
            <span>{item.label}</span>
            
            {activeModule === item.id && (
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-600 rounded-l-full shadow-[0_0_12px_rgba(79,70,229,0.5)]" />
            )}
          </button>
        ))}
      </nav>

      {/* User & Footer */}
      <div className="p-4 mt-auto border-t border-slate-800/50">
        <div className="p-4 bg-slate-800/40 rounded-2xl border border-slate-700/30">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
              {user?.name?.[0]}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-slate-200 truncate">{user?.name}</span>
              <span className="text-[10px] text-indigo-400 uppercase font-bold tracking-wider">{user?.role}</span>
            </div>
          </div>
          
          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-slate-700/50 hover:bg-red-500/10 text-slate-400 hover:text-red-400 text-xs font-bold transition-all border border-slate-600/30 hover:border-red-500/20"
          >
            <LogOut size={14} />
            Sair do Sistema
          </button>
        </div>
        
        <p className="mt-4 text-[10px] text-slate-600 text-center font-medium">
          v2.4.0 • Bridge Tecnologia
        </p>
      </div>
    </aside>
  )
}
