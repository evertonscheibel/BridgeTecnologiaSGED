import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Users, Plus, Search, X } from 'lucide-react';
import { api } from '../lib/api';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fullName: '', cpf: '', registration: '', departmentId: '', pin: '1234' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    api.employees.list(search || undefined).then(setEmployees).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search]);
  useEffect(() => { api.departments.list().then(setDepartments); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.employees.create(form);
      setShowForm(false);
      setForm({ fullName: '', cpf: '', registration: '', departmentId: '', pin: '1234' });
      load();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout>
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold font-outfit mb-2">Colaboradores</h2>
          <p className="text-slate-500 text-sm">Cadastro e gestão de funcionários.</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 text-sm"
        >
          <Plus size={18} /> Novo Colaborador
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          placeholder="Buscar por nome, CPF ou matrícula..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900/40 border border-slate-800 rounded-2xl py-4 pl-14 pr-6 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 transition-all"
        />
      </div>

      {/* Modal Form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full max-w-lg">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold font-outfit">Novo Colaborador</h3>
              <button onClick={() => setShowForm(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input required placeholder="Nome completo" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500" />
              <div className="grid grid-cols-2 gap-4">
                <input required placeholder="CPF (000.000.000-00)" value={form.cpf} onChange={e => setForm({...form, cpf: e.target.value})} className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500" />
                <input required placeholder="Matrícula" value={form.registration} onChange={e => setForm({...form, registration: e.target.value})} className="bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500" />
              </div>
              <select required value={form.departmentId} onChange={e => setForm({...form, departmentId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-indigo-500">
                <option value="">Selecione o departamento</option>
                {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              <input placeholder="PIN (4 dígitos)" value={form.pin} onChange={e => setForm({...form, pin: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500" />
              <button disabled={saving} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold py-3 rounded-xl transition-all">
                {saving ? 'Salvando...' : 'Cadastrar Colaborador'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-[2rem] overflow-hidden">
        {loading ? (
          <div className="p-20 flex justify-center"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>
        ) : (
          <table className="w-full text-left">
            <thead className="text-[10px] text-slate-500 uppercase font-bold tracking-widest bg-slate-800/20">
              <tr>
                <th className="px-8 py-5">Colaborador</th>
                <th className="px-8 py-5">CPF</th>
                <th className="px-8 py-5">Matrícula</th>
                <th className="px-8 py-5">Departamento</th>
                <th className="px-8 py-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {employees.map((emp) => (
                <tr key={emp.id} className="hover:bg-indigo-500/[0.02] transition-colors">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-indigo-400">
                        <Users size={18} />
                      </div>
                      <span className="text-sm font-bold text-white">{emp.fullName}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-sm text-slate-400 font-mono">{emp.cpf}</td>
                  <td className="px-8 py-5 text-sm text-slate-400 font-mono">{emp.registration}</td>
                  <td className="px-8 py-5 text-sm text-slate-400">{emp.department?.name}</td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${emp.active ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                      {emp.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
