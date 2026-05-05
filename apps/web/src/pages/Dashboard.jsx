import React from 'react'
import { FileText, Shield, Users, Bell, Search, Upload, LogOut, X, FolderOpen } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import DocumentList from '../components/DocumentList'
import DocumentUpload from '../components/DocumentUpload'
import DocumentSearch from '../components/DocumentSearch'
import FileBrowser from '../components/FileBrowser'

export default function Dashboard() {
  const { user, logout } = useAuthStore()

  const [isUploadOpen, setIsUploadOpen] = React.useState(false)

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Painel de Controle</h1>
          <p className="text-slate-400 text-sm font-medium">Bem-vindo de volta ao BridgeDoc SGED.</p>
        </div>
        <button 
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
        >
          <Upload size={18} />
          Novo Documento
        </button>
      </div>

      {isUploadOpen && (
        <div className="mb-8 p-6 bg-slate-800/40 border border-slate-700/50 rounded-3xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-lg">Upload de Documento</h3>
            <button onClick={() => setIsUploadOpen(false)} className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
              <X size={18} className="text-slate-400" />
            </button>
          </div>
          <DocumentUpload onComplete={() => setIsUploadOpen(false)} />
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {[
          { label: 'Documentos Pendentes', value: '12', icon: FileText, color: 'text-amber-400', bg: 'bg-amber-400/10' },
          { label: 'Assinaturas Hoje', value: '48', icon: Shield, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
          { label: 'Colaboradores', value: '1,240', icon: Users, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
          { label: 'Alertas de Auditoria', value: '0', icon: Bell, color: 'text-slate-400', bg: 'bg-slate-400/10' },
        ].map((stat, i) => (
          <div key={i} className="group p-6 rounded-3xl bg-slate-800/40 border border-slate-700/50 hover:border-indigo-500/30 transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-10 h-10 ${stat.bg} rounded-xl flex items-center justify-center ${stat.color} group-hover:scale-110 transition-transform`}>
                <stat.icon size={20} />
              </div>
              <span className="text-2xl font-bold text-white tracking-tight">{stat.value}</span>
            </div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          {/* Metadata Search */}
          <div>
            <h3 className="font-bold flex items-center gap-2 mb-4 text-slate-200">
              <Search size={18} className="text-indigo-400" />
              Pesquisar em Metadados
            </h3>
            <DocumentSearch />
          </div>

          {/* Recent List */}
          <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-slate-200">
              <FileText size={18} className="text-indigo-400" />
              Documentos Recentes
            </h3>
            <div className="bg-slate-800/20 border border-slate-700/30 rounded-[2rem] p-6">
              <DocumentList />
            </div>
          </div>
        </div>
        
        <div className="space-y-4">
          <h3 className="font-bold flex items-center gap-2 text-slate-200">
            <Bell size={18} className="text-amber-400" />
            Notificações
          </h3>
          <div className="bg-slate-800/40 border border-slate-700/50 rounded-3xl overflow-hidden">
            <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Feed de Atividades</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded-full font-bold">2 Novas</span>
            </div>
            <div className="p-4 space-y-1 divide-y divide-white/5">
              <div className="py-4 first:pt-0 last:pb-0 group cursor-pointer">
                <p className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">Novo Documento para Assinar</p>
                <p className="text-[10px] text-slate-500 mt-1">ASO - João Silva - Há 10 min</p>
              </div>
              <div className="py-4 group cursor-pointer">
                <p className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">Auditoria Concluída</p>
                <p className="text-[10px] text-slate-500 mt-1">Relatórios de Acesso - Há 2 horas</p>
              </div>
              <div className="py-4 group cursor-pointer">
                <p className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">Backup do MinIO Sincronizado</p>
                <p className="text-[10px] text-slate-500 mt-1">Sistema Automático - Ontem</p>
              </div>
            </div>
            <button className="w-full py-3 bg-white/5 hover:bg-white/10 text-xs font-bold text-indigo-400 transition-all border-t border-white/5">
              Ver Todas Notificações
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
