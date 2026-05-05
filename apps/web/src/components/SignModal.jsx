import React, { useState } from 'react'
import { Shield, FileText, CheckCircle2, X, AlertTriangle } from 'lucide-react'
import BiometricScan from './BiometricScan'
import api from '../services/authService'

export default function SignModal({ document, onComplete, onCancel }) {
  const [step, setStep] = useState('confirm') // confirm, biometric, signing, success, error
  const [signatureData, setSignatureData] = useState(null)

  const handleBiometricVerified = async (biometricData) => {
    setStep('signing')
    try {
      const response = await api.post('/signatures/sign', {
        documentId: document.id,
        biometricScore: biometricData.score,
      })
      setSignatureData(response.data)
      setStep('success')
    } catch (err) {
      setStep('error')
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl shadow-indigo-500/10">
        {step === 'confirm' && (
          <div className="p-8">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500">
                <Shield size={24} />
              </div>
              <button onClick={onCancel} className="text-slate-500 hover:text-white">
                <X size={20} />
              </button>
            </div>
            
            <h3 className="text-2xl font-bold mb-2">Assinatura Eletrônica</h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">
              Você está prestes a assinar o documento <span className="text-white font-medium">"{document.title}"</span>. 
              Esta ação tem validade jurídica e será registrada na trilha de auditoria do sistema.
            </p>

            <div className="bg-slate-800/50 rounded-2xl p-4 mb-8 flex items-center gap-4 border border-slate-700/50">
              <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-indigo-400">
                <FileText size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{document.title}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-widest">{document.type}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <button 
                onClick={onCancel}
                className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button 
                onClick={() => setStep('biometric')}
                className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/20"
              >
                Prosseguir para Biometria
              </button>
            </div>
          </div>
        )}

        {step === 'biometric' && (
          <BiometricScan 
            userId={document.employeeId} 
            onVerified={handleBiometricVerified}
            onCancel={() => setStep('confirm')}
          />
        )}

        {step === 'signing' && (
          <div className="p-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
            <h3 className="text-xl font-bold mb-2">Registrando Assinatura</h3>
            <p className="text-slate-400 text-sm">Gerando hash de conformidade e salvando no banco de dados...</p>
          </div>
        )}

        {step === 'success' && (
          <div className="p-12 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 mb-6">
              <CheckCircle2 size={48} />
            </div>
            <h3 className="text-2xl font-bold mb-2">Documento Assinado!</h3>
            <p className="text-slate-400 text-sm mb-8">
              O documento foi assinado com sucesso e a trilha de auditoria foi atualizada.
            </p>
            <div className="w-full p-4 bg-slate-950/50 rounded-2xl border border-slate-800 text-left mb-8">
              <p className="text-[10px] text-slate-500 uppercase font-bold mb-1">Hash de Integridade (SHA-256)</p>
              <p className="text-[11px] font-mono text-indigo-400 break-all">{signatureData?.hash}</p>
            </div>
            <button 
              onClick={onComplete}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-600/20"
            >
              Concluir
            </button>
          </div>
        )}

        {step === 'error' && (
          <div className="p-12 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mb-6">
              <AlertTriangle size={48} />
            </div>
            <h3 className="text-2xl font-bold mb-2">Erro na Assinatura</h3>
            <p className="text-slate-400 text-sm mb-8">
              Houve um problema técnico ao registrar sua assinatura. Por favor, tente novamente.
            </p>
            <button 
              onClick={() => setStep('confirm')}
              className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
            >
              Voltar e Tentar Novamente
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
