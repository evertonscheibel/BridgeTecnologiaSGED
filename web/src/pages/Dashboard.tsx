import React from 'react';
import Layout from '../components/Layout';
import { FileText, CheckCircle, AlertCircle, TrendingUp, Monitor } from 'lucide-react';

const stats = [
  { label: 'Documentos Pendentes', value: '24', icon: FileText, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  { label: 'Assinados (Hoje)', value: '12', icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
  { label: 'Taxa de Sucesso', value: '98.2%', icon: TrendingUp, color: 'text-indigo-400', bg: 'bg-indigo-400/10' },
  { label: 'Dispositivos Online', value: '6/8', icon: Monitor, color: 'text-slate-400', bg: 'bg-slate-400/10' },
];

export default function Dashboard() {
  return (
    <Layout>
      <div className="mb-10">
        <h2 className="text-3xl font-bold font-outfit mb-2">Painel de Controle</h2>
        <p className="text-slate-500 text-sm">Resumo operacional e métricas de conformidade.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <div key={i} className="bg-slate-900/40 border border-slate-800 p-6 rounded-3xl hover:border-slate-700 transition-colors group">
            <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
              <stat.icon size={24} />
            </div>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800 rounded-[2rem] p-8">
          <h4 className="font-bold text-lg mb-6">Atividade Recente</h4>
          <div className="space-y-6">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center gap-4 text-sm pb-6 border-b border-slate-800/50 last:border-0 last:pb-0">
                <div className="w-10 h-10 bg-slate-950 rounded-xl flex items-center justify-center text-slate-500">
                  <FileText size={18} />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-white">ASO - Admissional</p>
                  <p className="text-slate-500 text-xs">João Silva • 12/05/2024 14:30</p>
                </div>
                <span className="px-3 py-1 bg-emerald-400/10 text-emerald-400 text-[10px] font-bold rounded-full uppercase">Assinado</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800 rounded-[2rem] p-8">
          <h4 className="font-bold text-lg mb-6">Alertas de Auditoria</h4>
          <div className="space-y-4">
            <div className="p-4 bg-amber-400/5 border border-amber-400/20 rounded-2xl flex gap-3">
              <AlertCircle className="text-amber-400 shrink-0" size={18} />
              <div>
                <p className="text-xs font-bold text-amber-200 uppercase mb-1">Assinatura Pendente</p>
                <p className="text-[11px] text-amber-400/70">Ficha EPI - Unidade Industrial A (Vencimento em 2h)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
