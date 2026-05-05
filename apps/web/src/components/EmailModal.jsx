import React, { useState } from 'react'
import { X, Send, Loader2, Check, AlertCircle, FileText, Paperclip } from 'lucide-react'
import api from '../services/authService'

export default function EmailModal({ files, onClose, onSent }) {
  const [to, setTo] = useState('')
  const [subject, setSubject] = useState(`Documentos - BridgeDoc SGED`)
  const [message, setMessage] = useState('Segue(m) em anexo o(s) documento(s) solicitado(s).\n\nAtenciosamente,\nBridgeDoc SGED')
  const [status, setStatus] = useState('idle') // idle, sending, success, error
  const [errorMsg, setErrorMsg] = useState('')

  const handleSend = async (e) => {
    e.preventDefault()
    if (!to.trim()) return

    setStatus('sending')
    setErrorMsg('')

    try {
      await api.post('/files/send-email', {
        to: to.trim(),
        subject,
        message,
        filePaths: files.map((f) => f.path),
      })
      setStatus('success')
      setTimeout(() => onSent?.(), 1500)
    } catch (err) {
      setStatus('error')
      setErrorMsg(err.response?.data?.message || 'Falha ao enviar e-mail. Verifique a configuração SMTP.')
    }
  }

  return (
    <div className="email-overlay" onClick={onClose}>
      <div className="email-modal" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="email-header">
          <div className="email-header-info">
            <Send size={18} className="text-indigo-400" />
            <h3>Enviar Documentos por E-mail</h3>
          </div>
          <button onClick={onClose} className="email-close-btn">
            <X size={18} />
          </button>
        </div>

        {/* Attachments list */}
        <div className="email-attachments">
          <div className="email-attachments-header">
            <Paperclip size={14} className="text-slate-400" />
            <span>{files.length} anexo(s)</span>
          </div>
          <div className="email-attachments-list">
            {files.map((file) => (
              <div key={file.path} className="email-attachment-item">
                <FileText size={14} className="text-red-400" />
                <span>{file.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSend} className="email-form">
          <div className="email-field">
            <label>Para:</label>
            <input
              type="email"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="destinatario@empresa.com"
              required
              className="email-input"
              autoFocus
            />
          </div>

          <div className="email-field">
            <label>Assunto:</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="email-input"
            />
          </div>

          <div className="email-field">
            <label>Mensagem:</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="email-textarea"
              rows={4}
            />
          </div>

          {status === 'error' && (
            <div className="email-error">
              <AlertCircle size={14} />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!to.trim() || status === 'sending' || status === 'success'}
            className="email-send-btn"
          >
            {status === 'sending' ? (
              <><Loader2 size={16} className="animate-spin" /> Enviando...</>
            ) : status === 'success' ? (
              <><Check size={16} /> Enviado com sucesso!</>
            ) : (
              <><Send size={16} /> Enviar E-mail</>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
