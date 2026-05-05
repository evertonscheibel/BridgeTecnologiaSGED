import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { History, Shield, User, Globe, Code } from 'lucide-react';
import { api } from '../lib/api';

export default function AuditTrail() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.auditLogs.list()
      .then(setLogs)
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <div className="mb-10 flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold font-outfit mb-2">Trilha de Auditoria</h2>
          <p className="text-slate-500 text-sm">Histórico imutável de operações críticas do sistema.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 font-bold text-xs uppercase tracking-widest">
          <Shield size={14} />
          Cadeia de Integridade Verificada
        </div>
      </div>

      <div className="bg-slate-900/40 border border-slate-800 rounded-[2rem] overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : (
          <div className="space-y-4 p-8">
            {logs.length === 0 && (
              <p className="text-slate-500 text-center py-12">Nenhum registro de auditoria encontrado.</p>
            )}
            {logs.map((log) => (
              <div key={log.id} className="relative pl-10 pb-8 border-l-2 border-slate-800 last:pb-0">
                <div className="absolute -left-[9px] top-0 w-4 h-4 bg-indigo-600 rounded-full border-4 border-slate-950 shadow-lg shadow-indigo-600/50"></div>
                
                <div className="bg-slate-950/50 border border-slate-800/50 p-6 rounded-3xl group hover:border-slate-700 transition-all">
                  <div className="flex flex-wrap justify-between items-start gap-4 mb-4">
                    <div className="flex items-center gap-4">
                      <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                        {log.action}
                      </span>
                      <h5 className="font-bold text-white text-sm">{log.entityType} {log.entityId ? `#${log.entityId.slice(0, 8)}` : ''}</h5>
                    </div>
                    <span className="text-xs text-slate-500 font-mono italic">
                      {new Date(log.createdAt).toLocaleString('pt-BR')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex items-center gap-3 text-slate-400">
                      <User size={16} className="text-slate-600" />
                      <span className="text-xs">{log.user?.name || 'Sistema'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-400">
                      <Globe size={16} className="text-slate-600" />
                      <span className="text-xs font-mono">{log.ipAddress || '—'}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-400">
                      <Code size={16} className="text-slate-600" />
                      <span className="text-[10px] font-mono opacity-50 truncate">
                        {log.metadataJson ? JSON.stringify(log.metadataJson).slice(0, 40) + '...' : '—'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
