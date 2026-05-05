import React from 'react'
import { ShieldCheck, Search, Filter, Clock, User, HardDrive, History, FileCheck } from 'lucide-react'
import { useAudit } from '../hooks/useAudit'

export default function AuditPage() {
  const { auditLogs, isLoading } = useAudit()

  const getActionInfo = (action) => {
    switch (action) {
      case 'SIGN':
      case 'SIGN_DOCUMENT':
        return { icon: FileCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10' }
      case 'UPLOAD':
      case 'UPLOAD_DOCUMENT':
        return { icon: HardDrive, color: 'text-blue-400', bg: 'bg-blue-500/10' }
      case 'CREATE_EMPLOYEE':
      case 'UPDATE_EMPLOYEE':
        return { icon: User, color: 'text-indigo-400', bg: 'bg-indigo-500/10' }
      case 'LOGIN':
        return { icon: ShieldCheck, color: 'text-purple-400', bg: 'bg-purple-500/10' }
      default:
        return { icon: History, color: 'text-slate-400', bg: 'bg-slate-500/10' }
    }
  }

  return (
    <div className="animate-in fade-in duration-500 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <ShieldCheck className="text-indigo-400" />
            Integridade e Auditoria
          </h1>
          <p className="text-slate-400 text-sm font-medium mt-1">
            Rastreamento completo de todas as ações realizadas no sistema para conformidade legal.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-800/40 p-1.5 rounded-2xl border border-slate-700/50">
          <button className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20">Logs Recentes</button>
          <button className="px-5 py-2 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition-all">Exportar Relatório</button>
        </div>
      </div>

      <div className="relative">
        {/* Timeline Line */}
        <div className="absolute left-[23px] top-4 bottom-4 w-px bg-gradient-to-b from-indigo-500/50 via-slate-700 to-transparent z-0" />

        <div className="space-y-8 relative z-10">
          {isLoading ? (
            <div className="flex flex-col items-center py-20 gap-4">
              <div className="w-10 h-10 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
              <span className="text-slate-500 text-sm font-bold uppercase tracking-widest">Sincronizando feed de auditoria...</span>
            </div>
          ) : auditLogs?.length === 0 ? (
            <div className="py-20 text-center text-slate-500">Nenhum evento registrado ainda.</div>
          ) : (
            auditLogs?.map((log, i) => {
              const info = getActionInfo(log.action)
              return (
                <div key={log.id} className="flex gap-6 group">
                  <div className={`mt-1 w-12 h-12 rounded-2xl flex items-center justify-center border border-white/5 shadow-xl transition-all group-hover:scale-110 ${info.bg} ${info.color}`}>
                    <info.icon size={22} />
                  </div>
                  
                  <div className="flex-1 bg-slate-800/40 border border-slate-700/40 rounded-2xl p-5 hover:border-indigo-500/30 transition-all shadow-lg group-hover:bg-slate-800/60">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <span className={`text-[10px] font-black uppercase tracking-[0.2em] px-2 py-0.5 rounded ${info.bg} ${info.color}`}>
                          {log.action.replace(/_/g, ' ')}
                        </span>
                        <span className="text-sm font-bold text-slate-200">
                          {log.user?.name || 'Sistema'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-xs mt-2 sm:mt-0 italic font-medium">
                        <Clock size={12} />
                        {new Date(log.createdAt).toLocaleString('pt-BR')}
                      </div>
                    </div>
                    
                    <p className="text-sm text-slate-400 leading-relaxed mb-4">
                      Realizou uma ação na entidade <span className="text-indigo-400 font-bold">{log.entityType}</span> 
                      {log.entityId && <span> (ID: <code className="text-xs">{log.entityId.substring(0, 8)}...</code>)</span>}.
                    </p>

                    {log.metadataJson && (
                      <div className="bg-slate-900/50 rounded-xl p-3 border border-white/5">
                        <pre className="text-[10px] text-slate-500 font-mono whitespace-pre-wrap">
                          {JSON.stringify(log.metadataJson, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
