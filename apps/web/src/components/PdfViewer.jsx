import React from 'react'
import { X, Download, Mail, Maximize2, Minimize2 } from 'lucide-react'

export default function PdfViewer({ file, onClose }) {
  const [isFullscreen, setIsFullscreen] = React.useState(false)
  const previewUrl = `/api/files/preview?path=${encodeURIComponent(file.path)}`

  return (
    <div className="pdf-overlay" onClick={onClose}>
      <div
        className={`pdf-modal ${isFullscreen ? 'pdf-modal-full' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="pdf-header">
          <div className="pdf-header-info">
            <h3 className="pdf-title">{file.name}</h3>
          </div>
          <div className="pdf-header-actions">
            <a
              href={`/api/files/download?path=${encodeURIComponent(file.path)}`}
              download={file.name}
              className="pdf-header-btn"
              title="Download"
            >
              <Download size={16} />
            </a>
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="pdf-header-btn"
              title={isFullscreen ? 'Minimizar' : 'Tela cheia'}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>
            <button onClick={onClose} className="pdf-header-btn pdf-header-btn-close" title="Fechar">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* PDF Embed */}
        <div className="pdf-body">
          <iframe
            src={previewUrl}
            className="pdf-iframe"
            title={file.name}
          />
        </div>
      </div>
    </div>
  )
}
