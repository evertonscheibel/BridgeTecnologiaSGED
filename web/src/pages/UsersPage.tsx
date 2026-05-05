import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Plus, X, Mail, User as UserIcon, AlertCircle, Trash2, Edit2 } from 'lucide-react';
import { api } from '../lib/api';

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    profileId: '',
    active: true
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, profilesData] = await Promise.all([
        api.users.list(),
        api.users.getProfiles()
      ]);
      setUsers(usersData);
      setProfiles(profilesData);
    } catch (err) {
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (user: any = null) => {
    if (user) {
      setEditingUser(user);
      setForm({
        name: user.name,
        email: user.email,
        password: '', // Don't show password
        profileId: user.profileId,
        active: user.active
      });
    } else {
      setEditingUser(null);
      setForm({
        name: '',
        email: '',
        password: '',
        profileId: '',
        active: true
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingUser) {
        // Only send password if it's been changed
        const updateData = { ...form };
        if (!form.password) delete (updateData as any).password;
        await api.users.update(editingUser.id, updateData);
      } else {
        await api.users.create(form);
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      if (err.message === 'Forbidden resource' || err.message.includes('Acesso negado')) {
        alert('Ops! Você não tem permissão para realizar esta ação.');
      } else {
        alert(`Ops! ${err.message}`);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este usuário?')) return;
    try {
      await api.users.delete(id);
      loadData();
    } catch (err: any) {
      if (err.message === 'Forbidden resource' || err.message.includes('Acesso negado')) {
        alert('Ops! Você não tem permissão para excluir usuários.');
      } else {
        alert(`Não foi possível excluir: ${err.message}`);
      }
    }
  };


  return (
    <Layout>
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold font-outfit mb-2 text-white">Gestão de Usuários</h2>
          <p className="text-slate-500 text-sm">Administre os usuários responsáveis pelos setores e auditoria do sistema.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 text-sm"
        >
          <Plus size={18} /> Novo Usuário
        </button>
      </div>

      {/* Modal User Form */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full max-w-lg shadow-2xl relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-600/10 blur-[80px] rounded-full"></div>
            
            <div className="flex justify-between items-center mb-8 relative z-10">
              <h3 className="text-xl font-bold font-outfit flex items-center gap-2">
                {editingUser ? <Edit2 size={20} className="text-indigo-400" /> : <Plus size={20} className="text-indigo-400" />}
                {editingUser ? 'Editar Usuário' : 'Novo Usuário de Sistema'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider ml-1">Nome Completo</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    required 
                    placeholder="Ex: João da Silva" 
                    value={form.name} 
                    onChange={e => setForm({...form, name: e.target.value})} 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-colors" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider ml-1">E-mail de Acesso</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input 
                    required 
                    type="email"
                    placeholder="email@bridgedoc.com.br" 
                    value={form.email} 
                    onChange={e => setForm({...form, email: e.target.value})} 
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-11 pr-4 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-colors" 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider ml-1">Senha {editingUser && '(deixe em branco para manter)'}</label>
                <input 
                  required={!editingUser}
                  type="password"
                  placeholder="••••••••" 
                  value={form.password} 
                  onChange={e => setForm({...form, password: e.target.value})} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-700 focus:outline-none focus:border-indigo-500 transition-colors" 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-500 tracking-wider ml-1">Perfil de Acesso / Setor</label>
                <select 
                  required 
                  value={form.profileId} 
                  onChange={e => setForm({...form, profileId: e.target.value})} 
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-indigo-500 appearance-none transition-colors"
                >
                  <option value="">Selecione um perfil</option>
                  {profiles.map(p => (
                    <option key={p.id} value={p.id}>{p.name} - {p.description}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 py-2">
                <button 
                  type="button"
                  onClick={() => setForm({...form, active: !form.active})}
                  className={`w-12 h-6 rounded-full relative transition-colors ${form.active ? 'bg-indigo-600' : 'bg-slate-800'}`}
                >
                  <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${form.active ? 'left-7' : 'left-1'}`}></div>
                </button>
                <span className="text-sm text-slate-400">Usuário Ativo</span>
              </div>

              <button 
                disabled={submitting} 
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold py-4 rounded-2xl transition-all mt-4 flex items-center justify-center gap-2"
              >
                {submitting ? 'Salvando...' : editingUser ? 'Atualizar Usuário' : 'Criar Usuário'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-[2rem] overflow-hidden backdrop-blur-md">
        {loading ? (
          <div className="p-20 flex justify-center">
            <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead className="text-[10px] text-slate-500 uppercase font-bold tracking-widest bg-slate-800/20">
              <tr>
                <th className="px-8 py-5">Nome / Identificação</th>
                <th className="px-8 py-5">Perfil de Sistema</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-indigo-500/[0.02] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-11 h-11 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                        <UserIcon size={22} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{u.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium lowercase tracking-wide">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="text-sm text-slate-300 font-medium">{u.profile?.name}</span>
                      <span className="text-[10px] text-slate-500">{u.profile?.description}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${u.active ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${u.active ? 'text-emerald-500' : 'text-red-500'}`}>
                        {u.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => handleOpenModal(u)} 
                        className="p-2 bg-slate-800 text-slate-400 hover:text-white hover:bg-indigo-600 rounded-lg transition-all"
                        title="Editar"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(u.id)} 
                        className="p-2 bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                        title="Excluir"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <AlertCircle className="text-slate-700" size={48} />
                      <p className="text-slate-500 font-medium">Nenhum usuário cadastrado no sistema.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
