import React, { useState, useEffect } from 'react'
import { Shield, FileText, Lock, ArrowRight, X, History, CheckCircle, AlertTriangle, UserCheck } from 'lucide-react'
import api from '../services/authService'
import BiometricScan from '../components/BiometricScan'

export default function KioskPage() {
  const [step, setStep] = useState('welcome') // welcome, session_input, view, pin, biometric, success, error
  const [sessionId, setSessionId] = useState('')
  const [session, setSession] = useState(null)
  const [pin, setPin] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [evidence, setEvidence] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  const fetchSession = async (id) => {
    setIsLoading(true)
    setErrorMsg('')
    try {
      const res = await api.get(`/signatures/session/${id}`)
      setSession(res.data)
      setStep('view')
    } catch (err) {
      setErrorMsg('Sessão não encontrada ou já expirada.')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePinKey = (key) => {
    if (key === 'C') {
      setPin('')
    } else if (key === 'OK') {
      if (pin.length >= 4) {
        setStep('biometric')
      }
    } else if (typeof key === 'number' && pin.length < 6) {
      setPin(prev => prev + key)
    }
  }

  const handleBiometricVerified = async (biometricData) => {
    setStep('loading')
    try {
      const res = await api.post('/signatures/confirm', {
        sessionId: session.id,
        pin: pin
      })
      setEvidence(res.evidence)
      setStep('success')
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Erro ao confirmar assinatura.')
      setStep('error')
    }
  }

  if (step === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center p-12 h-[600px]">
        <div className="w-16 h-16 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-bold">Processando...</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="flex items-center gap-4 mb-12">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
          <Shield size={24} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Terminal de Assinatura</h1>
          <p className="text-indigo-400 text-[10px] uppercase font-bold tracking-widest">Kiosk Industrial • iDFace Ready</p>
        </div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 blur-[100px] rounded-full -mr-32 -mt-32"></div>

        {step === 'welcome' && (
          <div className="p-16 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-slate-950 rounded-3xl flex items-center justify-center mb-8 border border-slate-800">
              <UserCheck size={48} className="text-indigo-400" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Bem-vindo ao Atendimento</h2>
            <p className="text-slate-400 max-w-sm mb-12">
              Utilize este terminal para assinar seus documentos pendentes com validação biométrica.
            </p>
            <button 
              onClick={() => setStep('session_input')}
              className="px-12 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-600/20 flex items-center gap-3 group"
            >
              Iniciar Atendimento
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}

        {step === 'session_input' && (
          <div className="p-16 flex flex-col items-center">
            <h2 className="text-2xl font-bold mb-8">Informe o Código da Sessão</h2>
            <div className="w-full max-w-sm flex flex-col gap-4">
              <input 
                type="text" 
                placeholder="Ex: d8a3b2..."
                value={sessionId}
                onChange={(e) => setSessionId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-center text-xl font-bold text-indigo-400 focus:border-indigo-500 transition-all outline-none"
              />
              {errorMsg && <p className="text-red-400 text-sm text-center">{errorMsg}</p>}
              <button 
                onClick={() => fetchSession(sessionId)}
                disabled={isLoading || !sessionId}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-600/20"
              >
                {isLoading ? 'Buscando...' : 'Verificar Documento'}
              </button>
              <button 
                onClick={() => setStep('welcome')}
                className="w-full py-4 text-slate-500 hover:text-white transition-colors text-sm font-bold"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {step === 'view' && (
          <div className="p-16 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-slate-950 rounded-2xl flex items-center justify-center mb-6 border border-slate-800 text-indigo-500">
              <FileText size={40} />
            </div>
            <h2 className="text-3xl font-bold mb-4">Confirmar Documento</h2>
            <p className="text-slate-400 mb-8">
              Você está prestes a assinar: <span className="text-white font-bold">"{session.documentVersion.document.title}"</span>
            </p>
            
            <div className="w-full bg-slate-950/50 p-6 rounded-2xl border border-slate-800/50 text-left mb-8">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Colaborador</p>
                  <p className="font-bold text-slate-200">{session.employee.fullName}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Matrícula</p>
                  <p className="font-mono text-indigo-400 text-sm">{session.employee.registration}</p>
                </div>
              </div>
            </div>

            <div className="flex gap-4 w-full">
              <button 
                onClick={() => setStep('welcome')}
                className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all"
              >
                Sair
              </button>
              <button 
                onClick={() => setStep('pin')}
                className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-600/20"
              >
                Prosseguir
              </button>
            </div>
          </div>
        )}

        {step === 'pin' && (
          <div className="p-16 flex flex-col items-center">
            <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mb-6">
              <Lock size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Digite seu PIN</h2>
            <p className="text-slate-400 text-sm mb-8 text-center max-w-xs">Insira sua senha de colaborador para autorizar a biometria.</p>

            {/* PIN Dots */}
            <div className="flex gap-4 mb-8">
              {[0, 1, 2, 3].map(i => (
                <div key={i} className={`w-14 h-14 rounded-2xl border flex items-center justify-center transition-all ${pin.length > i ? 'bg-indigo-600 border-indigo-500' : 'bg-slate-950 border-slate-800'}`}>
                  {pin.length > i && <div className="w-3 h-3 bg-white rounded-full"></div>}
                </div>
              ))}
            </div>

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-3 w-full max-w-xs">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map(key => (
                <button
                  key={key}
                  onClick={() => handlePinKey(key)}
                  className={`py-6 rounded-2xl text-2xl font-bold transition-all border ${
                    key === 'OK' ? 'bg-indigo-600 border-indigo-500 text-white hover:bg-indigo-500' :
                    key === 'C' ? 'bg-red-500/10 border-red-500/20 text-red-400 hover:bg-red-500/30' :
                    'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'biometric' && (
          <BiometricScan 
            userId={session.employeeId}
            onVerified={handleBiometricVerified}
            onCancel={() => setStep('pin')}
          />
        )}

        {step === 'success' && (
          <div className="p-16 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-8 border border-emerald-500/20 animate-bounce">
              <CheckCircle size={56} />
            </div>
            <h2 className="text-4xl font-bold mb-4">Assinado!</h2>
            <p className="text-slate-400 mb-12 max-w-sm">
              O documento foi assinado eletronicamente e a evidência de auditoria foi registrada.
            </p>
            <button 
              onClick={() => setStep('welcome')}
              className="px-12 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-2xl transition-all"
            >
              Concluir e Voltar
            </button>
          </div>
        )}

        {step === 'error' && (
          <div className="p-16 flex flex-col items-center text-center">
            <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mb-6">
              <AlertTriangle size={48} />
            </div>
            <h2 className="text-2xl font-bold mb-4">Falha na Assinatura</h2>
            <p className="text-red-400 mb-12">{errorMsg}</p>
            <button 
              onClick={() => setStep('view')}
              className="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
            >
              Tentar Novamente
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
