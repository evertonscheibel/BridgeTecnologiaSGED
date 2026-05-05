import React, { useState, useEffect, useCallback } from 'react'
import {
  Folder, FileText, ChevronRight, ChevronDown, Search, Upload, Mail,
  Download, Eye, ArrowLeft, Loader2, X, Check, FolderOpen, Home,
  File, Image, FileSpreadsheet, RefreshCw
} from 'lucide-react'
import api from '../services/authService'
import PdfViewer from './PdfViewer'
import EmailModal from './EmailModal'
import SignModal from './SignModal'

function formatFileSize(bytes) {
  if (bytes === 0) return '—'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

function getFileIcon(file) {
  if (file.isDirectory) return <Folder size={18} className="text-amber-400" />
  switch (file.extension?.toLowerCase()) {
    case '.pdf': return <FileText size={18} className="text-red-400" />
    case '.jpg': case '.jpeg': case '.png': case '.gif': return <Image size={18} className="text-emerald-400" />
    case '.xls': case '.xlsx': case '.csv': return <FileSpreadsheet size={18} className="text-green-400" />
    case '.doc': case '.docx': return <FileText size={18} className="text-blue-400" />
    default: return <File size={18} className="text-slate-400" />
  }
}

function TreeNode({ node, currentPath, onNavigate, depth = 0 }) {
  const [expanded, setExpanded] = useState(depth < 1)
  const isActive = currentPath === node.path

  return (
    <div>
      <div
        className={`tree-node ${isActive ? 'tree-node-active' : ''}`}
        style={{ paddingLeft: 12 + depth * 16 }}
        onClick={() => { onNavigate(node.path); setExpanded(!expanded) }}
      >
        {node.children?.length > 0 ? (
          expanded ? <ChevronDown size={14} className="tree-chevron" /> : <ChevronRight size={14} className="tree-chevron" />
        ) : <span style={{ width: 14 }} />}
        {expanded ? <FolderOpen size={15} className="text-amber-400" /> : <Folder size={15} className="text-amber-400" />}
        <span className="tree-label">{node.name}</span>
      </div>
      {expanded && node.children?.map((child) => (
        <TreeNode key={child.path} node={child} currentPath={currentPath} onNavigate={onNavigate} depth={depth + 1} />
      ))}
    </div>
  )
}

export default function FileBrowser() {
  const [currentPath, setCurrentPath] = useState('')
  const [files, setFiles] = useState([])
  const [tree, setTree] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const [previewFile, setPreviewFile] = useState(null)
  const [emailModalOpen, setEmailModalOpen] = useState(false)
  const [signModalOpen, setSignModalOpen] = useState(false)
  const [documentToSign, setDocumentToSign] = useState(null)
  const [uploadStatus, setUploadStatus] = useState(null)

  const loadFiles = useCallback(async (dirPath = '') => {
    setIsLoading(true)
    try {
      const res = await api.get('/files', { params: { path: dirPath } })
      setFiles(res.data)
    } catch (err) {
      console.error('Failed to load files:', err)
      setFiles([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  const loadTree = useCallback(async () => {
    try {
      const res = await api.get('/files/tree', { params: { depth: 4 } })
      setTree(res.data)
    } catch (err) {
      console.error('Failed to load tree:', err)
    }
  }, [])

  useEffect(() => {
    loadFiles(currentPath)
    loadTree()
  }, [currentPath, loadFiles, loadTree])

  const navigateTo = (path) => {
    setCurrentPath(path)
    setSelectedFiles([])
    setSearchResults(null)
    setSearchQuery('')
  }

  const goUp = () => {
    const parts = currentPath.split('/')
    parts.pop()
    navigateTo(parts.join('/'))
  }

  const handleSearch = async () => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setSearchResults(null)
      return
    }
    setIsSearching(true)
    try {
      const res = await api.get('/files/search', { params: { q: searchQuery, path: currentPath } })
      setSearchResults(res.data)
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setIsSearching(false)
    }
  }

  const toggleSelect = (file) => {
    if (file.isDirectory) return
    setSelectedFiles((prev) =>
      prev.find((f) => f.path === file.path)
        ? prev.filter((f) => f.path !== file.path)
        : [...prev, file]
    )
  }

  const selectAll = () => {
    const allFiles = (searchResults || files).filter((f) => !f.isDirectory)
    if (selectedFiles.length === allFiles.length) {
      setSelectedFiles([])
    } else {
      setSelectedFiles(allFiles)
    }
  }

  const handleDownload = (file) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    const url = `/api/files/download?path=${encodeURIComponent(file.path)}`
    const a = document.createElement('a')
    a.href = url
    a.download = file.name
    a.click()
  }

  const handlePreview = (file) => {
    if (file.extension === '.pdf' || file.mimeType === 'application/pdf') {
      setPreviewFile(file)
    } else {
      handleDownload(file)
    }
  }

  const handleSignRequest = (file) => {
    setDocumentToSign({
      id: file.id || file.path, // Use path as fallback if id is missing
      title: file.name,
      type: 'Eletrônico',
      employeeId: 'f56a337c-4028-4ad0-82d8-5c4d334cb7f7' // Placeholder or from context
    })
    setSignModalOpen(true)
  }

  const handleUpload = async (e) => {
    const uploadedFile = e.target.files?.[0]
    if (!uploadedFile) return

    const formData = new FormData()
    formData.append('file', uploadedFile)

    setUploadStatus('uploading')
    try {
      await api.post(`/files/upload?path=${encodeURIComponent(currentPath)}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      setUploadStatus('success')
      loadFiles(currentPath)
      setTimeout(() => setUploadStatus(null), 2000)
    } catch (err) {
      setUploadStatus('error')
      setTimeout(() => setUploadStatus(null), 3000)
    }
    e.target.value = ''
  }

  const displayFiles = searchResults || files
  const breadcrumbs = currentPath ? currentPath.split('/') : []

  return (
    <div className="fb-container" id="file-browser">
      {/* Toolbar */}
      <div className="fb-toolbar">
        <div className="fb-toolbar-left">
          <button onClick={() => navigateTo('')} className="fb-btn-icon" title="Início">
            <Home size={16} />
          </button>
          {currentPath && (
            <button onClick={goUp} className="fb-btn-icon" title="Voltar">
              <ArrowLeft size={16} />
            </button>
          )}
          <button onClick={() => loadFiles(currentPath)} className="fb-btn-icon" title="Atualizar">
            <RefreshCw size={16} />
          </button>

          {/* Breadcrumbs */}
          <div className="fb-breadcrumbs">
            <span className="fb-breadcrumb" onClick={() => navigateTo('')}>Documentos</span>
            {breadcrumbs.map((crumb, i) => (
              <React.Fragment key={i}>
                <ChevronRight size={12} className="text-slate-600" />
                <span
                  className="fb-breadcrumb"
                  onClick={() => navigateTo(breadcrumbs.slice(0, i + 1).join('/'))}
                >
                  {crumb}
                </span>
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="fb-toolbar-right">
          {/* Search */}
          <div className="fb-search">
            <Search size={14} className="text-slate-500" />
            <input
              type="text"
              placeholder="Pesquisar arquivos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="fb-search-input"
            />
            {searchQuery && (
              <button onClick={() => { setSearchQuery(''); setSearchResults(null) }} className="fb-search-clear">
                <X size={12} />
              </button>
            )}
            {isSearching && <Loader2 size={14} className="animate-spin text-indigo-400" />}
          </div>

          {/* Actions */}
          {selectedFiles.length > 0 && (
            <>
              <button onClick={() => setEmailModalOpen(true)} className="fb-btn" title="Enviar por e-mail">
                <Mail size={15} />
                <span>E-mail ({selectedFiles.length})</span>
              </button>
              <button
                onClick={() => selectedFiles.forEach(handleDownload)}
                className="fb-btn"
                title="Download selecionados"
              >
                <Download size={15} />
              </button>
            </>
          )}

          <label className="fb-btn fb-btn-primary" title="Upload">
            <Upload size={15} />
            <span>Upload</span>
            <input type="file" className="hidden" onChange={handleUpload} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" />
          </label>

          {uploadStatus === 'uploading' && <Loader2 size={16} className="animate-spin text-indigo-400" />}
          {uploadStatus === 'success' && <Check size={16} className="text-emerald-400" />}
        </div>
      </div>

      <div className="fb-body">
        {/* Sidebar - Directory Tree */}
        <aside className="fb-sidebar">
          <h4 className="fb-sidebar-title">Pastas</h4>
          {tree ? (
            <TreeNode node={tree} currentPath={currentPath} onNavigate={navigateTo} />
          ) : (
            <div className="fb-sidebar-loading">
              <Loader2 size={16} className="animate-spin text-slate-500" />
            </div>
          )}
        </aside>

        {/* Main File List */}
        <main className="fb-main">
          {searchResults && (
            <div className="fb-search-info">
              <span>{searchResults.length} resultado(s) para "<strong>{searchQuery}</strong>"</span>
              <button onClick={() => { setSearchResults(null); setSearchQuery('') }} className="fb-search-clear-btn">
                Limpar busca
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="fb-loading">
              <Loader2 size={24} className="animate-spin text-indigo-400" />
              <span>Carregando...</span>
            </div>
          ) : displayFiles.length === 0 ? (
            <div className="fb-empty">
              <Folder size={40} className="text-slate-700" />
              <p>Pasta vazia</p>
              <p className="fb-empty-sub">Faça upload de documentos para começar</p>
            </div>
          ) : (
            <div className="fb-table-wrapper">
              <table className="fb-table">
                <thead>
                  <tr>
                    <th style={{ width: 36 }}>
                      <input type="checkbox" onChange={selectAll}
                        checked={selectedFiles.length > 0 && selectedFiles.length === displayFiles.filter(f => !f.isDirectory).length}
                        className="fb-checkbox"
                      />
                    </th>
                    <th>Nome</th>
                    <th style={{ width: 100 }}>Tamanho</th>
                    <th style={{ width: 140 }}>Modificado</th>
                    <th style={{ width: 100 }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {displayFiles.map((file) => {
                    const isSelected = selectedFiles.find((f) => f.path === file.path)
                    return (
                      <tr
                        key={file.path}
                        className={`fb-row ${isSelected ? 'fb-row-selected' : ''}`}
                        onDoubleClick={() => file.isDirectory ? navigateTo(file.path) : handlePreview(file)}
                      >
                        <td>
                          {!file.isDirectory && (
                            <input
                              type="checkbox"
                              checked={!!isSelected}
                              onChange={() => toggleSelect(file)}
                              className="fb-checkbox"
                            />
                          )}
                        </td>
                        <td>
                          <div className="fb-file-name" onClick={() => file.isDirectory ? navigateTo(file.path) : handlePreview(file)}>
                            {getFileIcon(file)}
                            <span>{file.name}</span>
                            {file.matchSource && (
                              <span className={`fb-match-badge ${file.matchSource === 'conteúdo' ? 'fb-match-content' : 'fb-match-name'}`}>
                                {file.matchSource}
                              </span>
                            )}
                          </div>
                          {file.snippet && (
                            <p className="fb-snippet">{file.snippet}</p>
                          )}
                        </td>
                        <td className="fb-cell-muted">{formatFileSize(file.size)}</td>
                        <td className="fb-cell-muted">
                          {new Date(file.modifiedAt).toLocaleDateString('pt-BR')}
                        </td>
                        <td>
                          {!file.isDirectory && (
                            <div className="fb-actions">
                              <button onClick={() => handlePreview(file)} className="fb-action-btn" title="Visualizar">
                                <Eye size={14} />
                              </button>
                              <button onClick={() => handleDownload(file)} className="fb-action-btn" title="Download">
                                <Download size={14} />
                              </button>
                              <button onClick={() => { setSelectedFiles([file]); setEmailModalOpen(true) }} className="fb-action-btn" title="E-mail">
                                <Mail size={14} />
                              </button>
                              {(file.extension === '.pdf' || file.mimeType === 'application/pdf') && (
                                <button onClick={() => handleSignRequest(file)} className="fb-action-btn text-indigo-400 hover:text-indigo-300" title="Assinar">
                                  <Shield size={14} />
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* PDF Preview Modal */}
      {previewFile && (
        <PdfViewer file={previewFile} onClose={() => setPreviewFile(null)} />
      )}

      {/* Email Modal */}
      {emailModalOpen && (
        <EmailModal
          files={selectedFiles}
          onClose={() => setEmailModalOpen(false)}
          onSent={() => { setEmailModalOpen(false); setSelectedFiles([]) }}
        />
      )}

      {/* Sign Modal */}
      {signModalOpen && (
        <SignModal 
          document={documentToSign}
          onComplete={() => { setSignModalOpen(false); loadFiles(currentPath) }}
          onCancel={() => setSignModalOpen(false)}
        />
      )}
    </div>
  )
}
