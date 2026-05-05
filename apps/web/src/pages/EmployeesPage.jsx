import React, { useState } from 'react'
import { Users, Search, Filter, Plus, UserPlus, Mail, CreditCard, Home, Shield } from 'lucide-react'
import { useEmployees } from '../hooks/useEmployees'

export default function EmployeesPage() {
  const [search, setSearch] = useState('')
  const { employees, isLoading, error } = useEmployees(search)

  return (
    <div className="animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Users className="text-indigo-400" />
            Gestão de Colaboradores
          </h1>
          <p className="text-slate-400 text-sm font-medium mt-1">Gerencie o cadastro e permissões dos funcionários.</p>
        </div>
        
        <button className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-600/20 active:scale-95">
          <UserPlus size={18} />
          Novo Colaborador
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1 relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-hover:text-indigo-400 transition-colors" size={18} />
          <input 
            type="text"
            placeholder="Pesquisar por nome, CPF ou matrícula..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800/40 border border-slate-700/50 rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-indigo-500 transition-all text-slate-200"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/60 border border-slate-700/50 text-slate-300 hover:text-white rounded-xl text-sm font-bold transition-all">
          <Filter size={16} />
          Filtros
        </button>
      </div>

      {/* Traditional Table */}
      <div className="bg-slate-800/20 border border-slate-700/30 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-800/50 border-b border-slate-700/50">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Colaborador</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Documento (CPF)</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Matrícula</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Departamento</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/30">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-10 h-10 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                      <span className="text-slate-500 text-sm">Carregando colaboradores...</span>
                    </div>
                  </td>
                </tr>
              ) : employees?.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-20 text-center text-slate-500">
                    Nenhum colaborador encontrado.
                  </td>
                </tr>
              ) : (
                employees?.map((emp) => (
                  <tr key={emp.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-slate-700 rounded-full flex items-center justify-center text-indigo-400 font-bold text-xs ring-2 ring-transparent group-hover:ring-indigo-500/20 transition-all">
                          {emp.fullName[0]}
                        </div>
                        <span className="text-sm font-bold text-slate-200 truncate max-w-[200px]">{emp.fullName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400 font-mono italic">
                      {emp.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")}
                    </td>
                    <td className="px-6 py-4">
                      <span className="bg-slate-700/40 px-2.5 py-1 rounded-lg text-[11px] font-bold text-slate-300 border border-slate-600/30">
                        {emp.registration}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-400">
                        <Home size={14} className="text-indigo-500/50" />
                        {emp.department?.name || 'Geral'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        emp.active 
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                          : 'bg-red-500/10 text-red-500 border-red-500/20'
                      }`}>
                        {emp.active ? 'ATIVO' : 'INATIVO'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all shadow-sm">
                          <Plus size={16} />
                        </button>
                        <button className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-all shadow-sm">
                          <Shield size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Placeholder */}
        <div className="p-4 bg-slate-800/30 border-t border-slate-700/50 flex justify-between items-center text-[11px] font-bold text-slate-500 uppercase tracking-widest px-8">
          <span>Mostrando {employees?.length || 0} de {employees?.length || 0} resultados</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-slate-700 rounded opacity-50 cursor-not-allowed">Anterior</button>
            <button className="px-3 py-1 bg-slate-700 rounded opacity-50 cursor-not-allowed">Próxima</button>
          </div>
        </div>
      </div>
    </div>
  )
}
