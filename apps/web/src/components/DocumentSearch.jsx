import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Search, FileText, User as UserIcon, Tag, X, Loader2, FileSearch, ArrowRight, BookOpen, Download } from 'lucide-react'
import api from '../services/authService'

function highlightText(text, keyword) {
  if (!keyword || !text) return text
  const regex = new RegExp(`(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  const parts = text.split(regex)
  return parts.map((part, i) =>
    regex.test(part)
      ? <mark key={i} className="search-highlight">{part}</mark>
      : part
  )
}

function getMatchBadge(source) {
  const config = {
    'título': { bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/30' },
    'colaborador': { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30' },
    'tipo': { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30' },
    'categoria': { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/30' },
    'conteúdo': { bg: 'bg-cyan-500/15', text: 'text-cyan-400', border: 'border-cyan-500/30' },
  }
  const c = config[source] || config['título']
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${c.bg} ${c.text} ${c.border}`}>
      {source.toUpperCase()}
    </span>
  )
}

export default function DocumentSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [totalResults, setTotalResults] = useState(0)
  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const debounceTimerRef = useRef(null)

  const performSearch = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.trim().length < 2) {
      setResults([])
      setTotalResults(0)
      setIsOpen(false)
      return
    }

    setIsLoading(true)
    try {
      const response = await api.get('/documents/search', { params: { q: searchQuery.trim() } })
      setResults(response.data)
      setTotalResults(response.data.length)
      setIsOpen(true)
    } catch (err) {
      console.error('Search failed:', err)
      setResults([])
      setTotalResults(0)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    if (!query || query.trim().length < 2) {
      setResults([])
      setTotalResults(0)
      setIsOpen(false)
      return
    }

    debounceTimerRef.current = setTimeout(() => {
      performSearch(query)
    }, 400)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [query, performSearch])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleClear = () => {
    setQuery('')
    setResults([])
    setTotalResults(0)
    setIsOpen(false)
    inputRef.current?.focus()
  }

  const handleDownload = async (doc) => {
    if (!doc.versions || doc.versions.length === 0) return
    try {
      const versionId = doc.versions[0].id
      const res = await api.get(`/documents/version/${versionId}/url`)
      if (res.data.url) {
        window.open(res.data.url, '_blank')
      }
    } catch (err) {
      console.error('Download failed:', err)
    }
  }

  return (
    <div ref={containerRef} className="search-container" id="document-search">
      {/* Search Input */}
      <div className={`search-input-wrapper ${isOpen ? 'search-input-active' : ''}`}>
        <div className="search-icon-wrapper">
          {isLoading ? (
            <Loader2 size={18} className="animate-spin text-indigo-400" />
          ) : (
            <Search size={18} className="text-slate-500" />
          )}
        </div>
        <input
          ref={inputRef}
          id="search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Pesquisar documentos por título, conteúdo, colaborador..."
          className="search-input"
          autoComplete="off"
        />
        {query && (
          <button onClick={handleClear} className="search-clear-btn" aria-label="Limpar pesquisa">
            <X size={16} />
          </button>
        )}
        {query.length >= 2 && !isLoading && (
          <div className="search-count-badge">
            {totalResults} {totalResults === 1 ? 'resultado' : 'resultados'}
          </div>
        )}
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="search-dropdown">
          {results.length === 0 && !isLoading ? (
            <div className="search-empty">
              <div className="search-empty-icon">
                <FileSearch size={32} />
              </div>
              <p className="search-empty-title">Nenhum resultado encontrado</p>
              <p className="search-empty-subtitle">
                Tente usar termos diferentes ou mais curtos
              </p>
            </div>
          ) : (
            <div className="search-results-list">
              {results.map((doc) => (
                <div key={doc.id} className="search-result-item" onClick={() => handleDownload(doc)}>
                  <div className="search-result-icon">
                    {doc.matchSources?.includes('conteúdo') ? (
                      <BookOpen size={18} className="text-cyan-400" />
                    ) : (
                      <FileText size={18} className="text-indigo-400" />
                    )}
                  </div>

                  <div className="search-result-content">
                    <div className="search-result-header">
                      <h4 className="search-result-title">
                        {highlightText(doc.title, query)}
                      </h4>
                      <div className="search-result-badges">
                        {doc.matchSources?.map((source, i) => (
                          <React.Fragment key={i}>{getMatchBadge(source)}</React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className="search-result-meta">
                      {doc.employee?.fullName && (
                        <span className="search-meta-item">
                          <UserIcon size={11} />
                          {highlightText(doc.employee.fullName, query)}
                        </span>
                      )}
                      {doc.documentType?.name && (
                        <span className="search-meta-item">
                          <Tag size={11} />
                          {highlightText(doc.documentType.name, query)}
                        </span>
                      )}
                      <span className="search-meta-item">
                        {new Date(doc.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>

                    {doc.contentSnippet && (
                      <div className="search-content-snippet">
                        <BookOpen size={12} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                        <p>{highlightText(doc.contentSnippet, query)}</p>
                      </div>
                    )}
                  </div>

                  <div className="search-result-action">
                    <Download size={16} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
