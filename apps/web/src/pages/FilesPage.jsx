import React from 'react'
import { FolderOpen } from 'lucide-react'
import FileBrowser from '../components/FileBrowser'

export default function FilesPage() {
  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Explorador de Arquivos</h1>
        <p className="text-slate-400 text-sm">Gerencie documentos PDF e anexos diretamente do diretório do servidor.</p>
      </div>
      
      <div className="bg-slate-800/20 border border-slate-700/30 rounded-3xl overflow-hidden">
        <FileBrowser />
      </div>
    </div>
  )
}
