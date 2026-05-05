import React from 'react'
import { Settings, User, Shield, Key, Bell, Save, Trash2, Check, X, ShieldAlert } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { useUsers } from '../hooks/useUsers'

export default function SettingsPage() {
  const { user: currentUser } = useAuthStore()
  const { users, profiles, isLoading, update, remove } = useUsers()

  const isAdmin = currentUser?.role === 'Admin'

  const handleToggleStatus = (user) => {
    update({ id: user.id, data: { active: !user.active } })
  }

  const handleChangeProfile = (user, profileId) => {
    update({ id: user.id, data: { profileId } })
  }

  return (
    <div className="animate-in fade-in duration-500 max-w-6xl mx-auto pb-20">
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <Settings className="text-indigo-400" />
          Configurações do Sistema
        </h1>
        <p className="text-slate-400 text-sm font-medium mt-1">
          Gerencie seu perfil e as regras de acesso da plataforma.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Mini */}
        <div className="lg:col-span-1 space-y-2">
          <button className="w-full flex items-center gap-3 px-4 py-2.5 bg-indigo-600/10 text-indigo-400 rounded-xl text-sm font-bold border border-indigo-500/20 transition-all">
            <User size={18} />
            Meu Perfil
          </button>
          {isAdmin && (
            <button className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:bg-slate-800/40 rounded-xl text-sm font-bold transition-all">
              <Shield size={18} />
              Gestão de Acessos
            </button>
          )}
          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:bg-slate-800/40 rounded-xl text-sm font-bold transition-all">
            <Bell size={18} />
            Notificações
          </button>
          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-slate-400 hover:bg-slate-800/40 rounded-xl text-sm font-bold transition-all">
            <Key size={18} />
            Segurança
          </button>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-8">
          {/* User Profile Card */}
          <div className="bg-slate-800/20 border border-slate-700/30 rounded-3xl p-8 backdrop-blur-sm">
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <User size={20} className="text-indigo-400" />
              Informações Pessoais
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-1">Nome Completo</label>
                <div className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-300 font-bold">
                  {currentUser?.name}
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest pl-1">E-mail Corporativo</label>
                <div className="w-full bg-slate-900/50 border border-slate-700/50 rounded-xl px-4 py-3 text-sm text-slate-300 font-bold">
                  {currentUser?.email}
                </div>
              </div>
            </div>
          </div>

          {/* RBAC Management (Admin Only) */}
          {isAdmin && (
            <div className="bg-slate-800/20 border border-slate-700/30 rounded-3xl p-8 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-lg font-bold text-white mb-1 flex items-center gap-2">
                    <Shield size={20} className="text-indigo-400" />
                    Regras de Acesso e Usuários
                  </h2>
                  <p className="text-xs text-slate-500 font-medium tracking-tight">Defina quem pode acessar cada módulo do sistema.</p>
                </div>
                <button className="px-4 py-2 bg-slate-700/40 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-xl border border-slate-600/50 transition-all">
                  Novo Usuário
                </button>
              </div>

              {isLoading ? (
                <div className="flex justify-center py-10">
                  <div className="w-8 h-8 border-4 border-indigo-500/10 border-t-indigo-500 rounded-full animate-spin"></div>
                </div>
              ) : (
                <div className="overflow-hidden bg-slate-900/40 rounded-2xl border border-slate-700/40">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-700/40">
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase">Usuário</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase">Perfil / Permissão</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase text-center">Status</th>
                        <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/20">
                      {users?.map(u => (
                        <tr key={u.id} className="hover:bg-white/[0.02] transition-all group">
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-200">{u.name}</span>
                              <span className="text-[10px] text-slate-500 italic">{u.email}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <select 
                              value={u.profileId}
                              onChange={(e) => handleChangeProfile(u, e.target.value)}
                              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-indigo-400 font-bold focus:outline-none focus:border-indigo-500"
                            >
                              {profiles?.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                              ))}
                            </select>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <button 
                              onClick={() => handleToggleStatus(u)}
                              className={`px-3 py-1 rounded-full text-[9px] font-black tracking-widest border transition-all ${
                                u.active 
                                  ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' 
                                  : 'bg-red-500/10 text-red-500 border-red-500/30'
                              }`}
                            >
                              {u.active ? 'ATIVO' : 'SUSPENSO'}
                            </button>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => remove(u.id)}
                              className="p-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all active:scale-90"
                              title="Excluir Usuário"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="mt-8 p-4 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl flex gap-4">
                <ShieldAlert className="text-indigo-400 shrink-0" size={20} />
                <p className="text-xs text-slate-400 leading-relaxed font-medium">
                  <strong className="text-white block mb-0.5">Nota sobre Permissões:</strong>
                  As alterações de perfis entram em vigor no próximo login do usuário. 
                  O perfil <span className="text-white">Admin</span> tem acesso total e gerenciamento de banco de dados.
                  O perfil <span className="text-white">Jurídico</span> visualiza logs mas não edita colaboradores.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
