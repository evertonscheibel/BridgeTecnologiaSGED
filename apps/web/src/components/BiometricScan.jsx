import React, { useState, useEffect } from 'react'
import { Camera, ShieldCheck, X, Loader2, UserCheck } from 'lucide-react'
import api from '../services/authService'

export default function BiometricScan({ userId, onVerified, onCancel }) {
  const [step, setStep] = useState('active') // active, scanning, verified, error
  const [score, setScore] = useState(0)

  const startScan = async () => {
    setStep('scanning')
    try {
      // Simulate real biometric delay
      await new Promise(resolve => setTimeout(resolve, 2500))
      
      const response = await api.post('/auth/biometric-verify', { userId })
      if (response.data.success) {
        setScore(response.data.score)
        setStep('verified')
        setTimeout(() => onVerified(response.data), 1500)
      } else {
        setStep('error')
      }
    } catch (err) {
      setStep('error')
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative corner light */}
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
        
        <div className="flex justify-between items-center mb-8 relative z-10">
          <h3 className="text-lg font-bold">Validação Biométrica</h3>
          <button onClick={onCancel} className="text-slate-500 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex flex-col items-center text-center relative z-10">
          <div className="relative mb-8">
            <div className={`w-48 h-48 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
              step === 'scanning' ? 'border-indigo-500 border-t-transparent animate-spin' : 
              step === 'verified' ? 'border-emerald-500 bg-emerald-500/5' : 'border-slate-800'
            }`}>
              {step === 'verified' ? (
                <ShieldCheck className="text-emerald-500 animate-pulse" size={64} />
              ) : (
                <div className="w-40 h-40 rounded-full bg-slate-950 flex items-center justify-center overflow-hidden relative">
                  <UserCheck className={step === 'scanning' ? 'text-indigo-500/50' : 'text-slate-700'} size={64} />
                  {step === 'scanning' && (
                    <div className="absolute inset-0 bg-indigo-500/10 animate-pulse flex items-center justify-center">
                      <div className="w-full h-1 bg-indigo-500/50 absolute top-0 animate-[scan_2s_ease-in-out_infinite]"></div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <h4 className="text-xl font-bold mb-2">
            {step === 'active' && 'Posicione seu rosto'}
            {step === 'scanning' && 'Analisando biometria...'}
            {step === 'verified' && 'Identidade Confirmada'}
            {step === 'error' && 'Falha na Validação'}
          </h4>
          
          <p className="text-sm text-slate-400 max-w-[240px]">
            {step === 'active' && 'Aproxime-se do dispositivo iDFace para iniciar o reconhecimento facial.'}
            {step === 'scanning' && 'Processando pontos faciais e verificando autenticidade.'}
            {step === 'verified' && `Match de ${(score * 100).toFixed(1)}% encontrado no banco de dados.`}
            {step === 'error' && 'Não foi possível confirmar sua identidade. Tente novamente.'}
          </p>

          <div className="mt-8 w-full">
            {step === 'active' && (
              <button 
                onClick={startScan}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2"
              >
                <Camera size={20} />
                Iniciar Captura
              </button>
            )}
            {step === 'error' && (
              <button 
                onClick={() => setStep('active')}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
              >
                Tentar Novamente
              </button>
            )}
          </div>
        </div>
      </div>
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { top: 0; }
          50% { top: 100%; }
          100% { top: 0; }
        }
      `}} />
    </div>
  )
}
