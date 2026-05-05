import React, { useState } from 'react'
import { Upload, X, FileText, CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { useDocuments } from '../hooks/useDocuments'

export default function DocumentUpload({ onComplete }) {
  const [file, setFile] = useState(null)
  const [title, setTitle] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [type, setType] = useState('ASO')
  const { upload, isUploading } = useDocuments()
  const [status, setStatus] = useState('idle') // idle, uploading, success, error

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) {
      setFile(e.target.files[0])
      if (!title) setTitle(e.target.files[0].name.split('.')[0])
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!file || !employeeId) return

    const formData = new FormData()
    formData.append('file', file)
    formData.append('title', title)
    formData.append('employeeId', employeeId)
    formData.append('type', type)

    try {
      setStatus('uploading')
      await upload(formData)
      setStatus('success')
      setTimeout(() => {
        onComplete?.()
        reset()
      }, 1500)
    } catch (err) {
      setStatus('error')
    }
  }

  const reset = () => {
    setFile(null)
    setTitle('')
    setEmployeeId('')
    setType('ASO')
    setStatus('idle')
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700 p-6 rounded-2xl shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Upload className="text-indigo-400" size={20} />
          Novo Documento
        </h3>
        {file && (
          <button onClick={reset} className="text-slate-500 hover:text-white transition-colors">
            <X size={18} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {!file ? (
          <div 
            className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center gap-3 hover:border-indigo-500/50 hover:bg-indigo-500/5 transition-all cursor-pointer group"
            onClick={() => document.getElementById('fileInput').click()}
          >
            <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center text-slate-500 group-hover:text-indigo-400 transition-colors">
              <Upload size={24} />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-300">Clique ou arraste o arquivo</p>
              <p className="text-xs text-slate-500">PDF, JPG ou PNG (Max 10MB)</p>
            </div>
            <input id="fileInput" type="file" className="hidden" onChange={handleFileChange} accept=".pdf,.png,.jpg,.jpeg" />
          </div>
        ) : (
          <div className="bg-slate-950/50 border border-slate-700 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-indigo-500/10 rounded-lg flex items-center justify-center text-indigo-400">
              <FileText size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
            </div>
            {status === 'success' && <CheckCircle2 className="text-emerald-500" size={20} />}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Título</label>
            <input 
              value={title} 
              onChange={e => setTitle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none transition-colors"
              placeholder="Ex: ASO Periódico 2026"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Matrícula/CPF do Colaborador</label>
            <input 
              value={employeeId}
              onChange={e => setEmployeeId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none transition-colors"
              placeholder="ID do Prisma ou CPF"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tipo Documental</label>
          <select 
            value={type}
            onChange={e => setType(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-indigo-500 outline-none transition-colors"
          >
            <option value="ASO">ASO (Atestado Saúde Ocupacional)</option>
            <option value="EXAME">Exame Complementar</option>
            <option value="FICHA_EPI">Ficha de EPI</option>
            <option value="ADVERTENCIA">Advertência</option>
            <option value="CONTRATO">Contrato de Trabalho</option>
            <option value="TERMO_INTERNO">Termo Interno</option>
          </select>
        </div>

        <button 
          type="submit"
          disabled={!file || !employeeId || isUploading}
          className="w-full h-11 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
        >
          {status === 'uploading' ? <Loader2 className="animate-spin" size={20} /> : (
            status === 'success' ? 'Enviado!' : (
              status === 'error' ? 'Erro no Envio' : 'Fazer Upload'
            )
          )}
        </button>
      </form>
    </div>
  )
}
