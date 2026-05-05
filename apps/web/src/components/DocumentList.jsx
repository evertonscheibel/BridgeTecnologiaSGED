import React, { useState } from 'react'
import { FileText, Download, User as UserIcon, Calendar, Tag, ShieldCheck, Clock, PenTool, Mail, Check, X } from 'lucide-react'
import { useDocuments } from '../hooks/useDocuments'
import SignModal from './SignModal'
import EmailModal from './EmailModal'

export default function DocumentList() {
  const { documents, isLoading } = useDocuments()
  const [selectedDoc, setSelectedDoc] = useState(null)
  const [checkedDocs, setCheckedDocs] = useState([])
  const [emailModalOpen, setEmailModalOpen] = useState(false)

  const toggleCheck = (doc) => {
    setCheckedDocs(prev => 
      prev.find(d => d.id === doc.id)
        ? prev.filter(d => d.id !== doc.id)
        : [...prev, doc]
    )
  }

  const selectAll = () => {
    if (checkedDocs.length === documents.length) {
      setCheckedDocs([])
    } else {
      setCheckedDocs(documents)
    }
  }

  const prepareEmailData = () => {
    // Transform DB documents to the format expected by EmailModal (which expects a 'path' property)
    // For now we use a simulated path based on ID for the backend to handle
    return checkedDocs.map(d => ({
      id: d.id,
      name: d.title + '.pdf',
      path: `db-file://${d.id}` // Special prefix for backend to know it's a DB file
    }))
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
        <p className="text-slate-500 text-sm font-medium">Carregando documentos...</p>
      </div>
    )
  }

  if (!documents || documents.length === 0) {
    return (
      <div className="bg-slate-800/20 border border-slate-700/50 rounded-2xl py-20 flex flex-col items-center justify-center text-center px-4">
        <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center text-slate-600 mb-4">
          <FileText size={32} />
        </div>
        <h3 className="text-lg font-bold">Nenhum documento encontrado</h3>
        <p className="text-slate-500 text-sm max-w-xs mt-1">
          Faça o upload do primeiro documento ou ajuste seus filtros de busca.
        </p>
      </div>
    )
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SIGNED': return <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">ASSINADO</span>
      case 'PENDING': return <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold border border-amber-500/20">PENDENTE</span>
      default: return <span className="px-2 py-0.5 rounded-full bg-slate-500/10 text-slate-500 text-[10px] font-bold border border-slate-500/20">{status}</span>
    }
  }

  return (
    <div className="space-y-6">
      {/* Action Bar for multi-select */}
      {checkedDocs.length > 0 && (
        <div className="flex items-center justify-between p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-600/30 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3 ml-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-white text-xs font-bold">
              {checkedDocs.length}
            </div>
            <span className="text-white text-sm font-bold">Documentos selecionados</span>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setCheckedDocs([])}
              className="px-4 py-2 hover:bg-white/10 text-white/80 hover:text-white rounded-xl text-xs font-bold transition-all"
            >
              Cancelar
            </button>
            <button 
              onClick={() => setEmailModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2 bg-white text-indigo-600 hover:bg-indigo-50 rounded-xl text-xs font-bold shadow-md transition-all"
            >
              <Mail size={16} />
              Enviar por E-mail
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {documents.map((doc) => {
          const isChecked = checkedDocs.find(d => d.id === doc.id)
          return (
            <div 
              key={doc.id} 
              className={`bg-slate-800/40 border rounded-2xl p-5 hover:border-slate-500 transition-all group relative overflow-hidden ${
                isChecked ? 'border-indigo-500 bg-indigo-500/5 ring-1 ring-indigo-500/20' : 'border-slate-700/50'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div 
                  onClick={() => toggleCheck(doc)}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
                    isChecked ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-indigo-400 group-hover:bg-slate-800'
                  }`}
                >
                  {isChecked ? <Check size={20} /> : <FileText size={20} />}
                </div>
                {getStatusBadge(doc.status)}
              </div>

            <h4 className="font-bold text-sm mb-1 truncate group-hover:text-indigo-400 transition-colors">
              {doc.title}
            </h4>

            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <Tag size={12} />
                <span className="font-medium">{doc.type}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <UserIcon size={12} />
                <span className="font-medium truncate">{doc.employee?.name || 'Colaborador desconhecido'}</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-500">
                <Calendar size={12} />
                <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-4 border-t border-slate-700/50">
              {doc.status === 'PENDING' ? (
                <button 
                  onClick={() => setSelectedDoc(doc)}
                  className="flex-1 h-9 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
                >
                  <PenTool size={14} />
                  Assinar Agora
                </button>
              ) : (
                <button className="flex-1 h-9 bg-slate-700 hover:bg-slate-600 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2">
                  <Clock size={14} />
                  Ver Detalhes
                </button>
              )}
              <button className="w-9 h-9 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white rounded-lg flex items-center justify-center transition-all">
                <Download size={16} />
              </button>
            </div>
            
            {doc.status === 'SIGNED' && (
              <div className="absolute top-2 right-2 opacity-10">
                <ShieldCheck size={48} className="text-emerald-500" />
              </div>
            )}
          </div>
        )
      })}
    </div>

      {emailModalOpen && (
        <EmailModal 
          files={prepareEmailData()}
          onClose={() => setEmailModalOpen(false)}
          onSent={() => { 
            setEmailModalOpen(false)
            setCheckedDocs([])
          }}
        />
      )}
    </div>
  )
}
