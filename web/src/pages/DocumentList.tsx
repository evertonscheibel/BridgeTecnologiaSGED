import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Search, Download, FileText, PenTool, Plus, X, Upload } from 'lucide-react';
import { api } from '../lib/api';
import { useNavigate } from 'react-router-dom';

export default function DocumentList() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [docTypes, setDocTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({ employeeId: '', documentTypeId: '', title: '' });
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    api.documents.list().then(setDocuments).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    api.employees.list().then(setEmployees).catch(() => {});
    api.documentTypes.list().then(setDocTypes).catch(() => {});
  }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('employeeId', form.employeeId);
      formData.append('documentTypeId', form.documentTypeId);
      formData.append('title', form.title);
      await api.documents.upload(formData);
      setShowUpload(false);
      setFile(null);
      setForm({ employeeId: '', documentTypeId: '', title: '' });
      load();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSign = async (doc: any) => {
    try {
      const session = await api.signature.createSession({
        employeeId: doc.employeeId,
        documentVersionId: doc.versions[0]?.id,
        authMethod: 'PIN',
      });
      navigate(`/kiosk/${session.id}`);
    } catch (err: any) {
      alert(`Erro: ${err.message}`);
    }
  };

  const sensitivityLabel = (level: number) => {
    const labels: Record<number, { text: string; cls: string }> = {
      1: { text: 'Administrativo', cls: 'bg-slate-500/10 text-slate-400' },
      2: { text: 'Funcional', cls: 'bg-blue-500/10 text-blue-400' },
      3: { text: 'Sensível', cls: 'bg-amber-500/10 text-amber-400' },
      4: { text: 'Crítico-Jurídico', cls: 'bg-red-500/10 text-red-400' },
    };
    const l = labels[level] || labels[1];
    return <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${l.cls}`}>{l.text}</span>;
  };

  return (
    <Layout>
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold font-outfit mb-2">Gerenciamento de Documentos</h2>
          <p className="text-slate-500 text-sm">Controle total sobre o ciclo de vida documental.</p>
        </div>
        <button onClick={() => setShowUpload(true)} className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-2xl transition-all shadow-lg shadow-indigo-600/20 flex items-center gap-2 text-sm">
          <Upload size={18} /> Upload Documento
        </button>
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full max-w-lg">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-xl font-bold font-outfit">Upload de Documento</h3>
              <button onClick={() => setShowUpload(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
            </div>
            <form onSubmit={handleUpload} className="space-y-4">
              <input required placeholder="Título do documento" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500" />
              <select required value={form.employeeId} onChange={e => setForm({...form, employeeId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-indigo-500">
                <option value="">Selecione o colaborador</option>
                {employees.map((emp: any) => <option key={emp.id} value={emp.id}>{emp.fullName} ({emp.registration})</option>)}
              </select>
              <select required value={form.documentTypeId} onChange={e => setForm({...form, documentTypeId: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-sm text-white focus:outline-none focus:border-indigo-500">
                <option value="">Tipo documental</option>
                {docTypes.map((dt: any) => <option key={dt.id} value={dt.id}>{dt.name}</option>)}
              </select>
              <div className="border-2 border-dashed border-slate-800 rounded-xl p-6 text-center hover:border-indigo-500/50 transition-colors">
                <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} className="hidden" id="file-upload" />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="mx-auto text-slate-500 mb-2" size={32} />
                  <p className="text-sm text-slate-400">{file ? file.name : 'Clique para selecionar o arquivo'}</p>
                </label>
              </div>
              <button disabled={uploading || !file} className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white font-bold py-3 rounded-xl transition-all">
                {uploading ? 'Enviando...' : 'Enviar Documento'}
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
                <th className="px-8 py-5">Documento</th>
                <th className="px-8 py-5">Colaborador</th>
                <th className="px-8 py-5">Tipo / Sensibilidade</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-indigo-500/[0.02] transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-slate-950 border border-slate-800 rounded-xl flex items-center justify-center text-indigo-400">
                        <FileText size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white group-hover:text-indigo-400 transition-colors">{doc.title}</p>
                        <p className="text-[10px] text-slate-500 font-mono">v{doc.versions?.[0]?.versionNumber || 1} • {doc.id.slice(0, 8).toUpperCase()}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-medium text-slate-200">{doc.employee?.fullName}</p>
                    <p className="text-[10px] text-slate-500">{doc.employee?.cpf}</p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs text-slate-400 mb-1">{doc.documentType?.name}</p>
                    {sensitivityLabel(doc.documentType?.sensitivityLevel || 1)}
                  </td>
                  <td className="px-8 py-6">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      doc.status === 'SIGNED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'
                    }`}>
                      {doc.status === 'SIGNED' ? 'Assinado' : 'Pendente'}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-2">
                      {doc.status === 'PENDING' && (
                        <button onClick={() => handleSign(doc)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600 hover:text-white rounded-lg transition-all text-xs font-bold">
                          <PenTool size={14} /> Assinar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-8 py-16 text-center text-slate-500">Nenhum documento encontrado.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </Layout>
  );
}
