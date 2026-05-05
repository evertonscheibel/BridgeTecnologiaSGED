import React from 'react';
import { Shield, FileText, Lock, ArrowRight, X, History, CheckCircle, AlertTriangle } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';

export default function KioskView() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [step, setStep] = React.useState<'loading' | 'view' | 'pin' | 'success' | 'error'>('loading');
  const [session, setSession] = React.useState<any>(null);
  const [pin, setPin] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');
  const [evidence, setEvidence] = React.useState<any>(null);
  const [pinError, setPinError] = React.useState(false);

  React.useEffect(() => {
    if (sessionId) {
      api.signature.getSession(sessionId)
        .then(data => {
          setSession(data);
          setStep('view');
        })
        .catch(err => {
          setErrorMsg(err.message || 'Sessão não encontrada ou expirada.');
          setStep('error');
        });
    }
  }, [sessionId]);

  const handlePinKey = (key: string | number) => {
    setPinError(false);
    if (key === 'C') {
      setPin('');
    } else if (key === 'OK') {
      if (pin.length >= 4) {
        setStep('loading');
        api.signature.confirm(sessionId!, pin)
          .then((result) => {
            setEvidence(result.evidence);
            setStep('success');
          })
          .catch(err => {
            setErrorMsg(err.message || 'PIN incorreto. Tente novamente.');
            setPinError(true);
            setPin('');
            setStep('pin');
          });
      }
    } else if (typeof key === 'number' && pin.length < 6) {
      setPin(prev => prev + key);
    }
  };

  // ── LOADING ──
  if (step === 'loading') return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-6">
      <div className="w-20 h-20 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-slate-400 text-xl font-outfit">Carregando...</p>
    </div>
  );

  // ── ERROR ──
  if (step === 'error') return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-10">
      <div className="w-32 h-32 bg-red-500/10 rounded-full flex items-center justify-center mb-8 border-2 border-red-500/30">
        <AlertTriangle size={64} className="text-red-500" />
      </div>
      <h2 className="text-4xl font-outfit font-bold text-red-400 mb-4 text-center">Erro na Sessão</h2>
      <p className="text-slate-400 text-xl mb-12 text-center max-w-md">{errorMsg || 'Não foi possível carregar a sessão de assinatura.'}</p>
      <button
        onClick={() => window.location.href = '/documents'}
        className="px-12 py-5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xl rounded-2xl transition-all min-h-[72px]"
      >
        ← Voltar ao Sistema
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-white font-inter p-6 lg:p-10 flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <Shield size={32} />
          </div>
          <div>
            <h1 className="text-2xl font-outfit font-bold tracking-tight">Terminal de Assinatura</h1>
            <p className="text-indigo-400 text-xs font-bold uppercase tracking-widest">BridgeDoc Legal • Kiosk</p>
          </div>
        </div>
        <button
          onClick={() => window.location.href = '/documents'}
          className="w-14 h-14 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-slate-500 hover:text-white transition-colors"
        >
          <X size={28} />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto w-full">
        {/* ── STEP: VIEW ── */}
        {step === 'view' && (
          <div className="w-full bg-slate-900/50 border border-slate-800 rounded-[2rem] p-8 lg:p-12 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-slate-950 border-2 border-slate-800 rounded-3xl flex items-center justify-center text-indigo-500 mb-8">
              <FileText size={48} />
            </div>
            <h2 className="text-3xl lg:text-4xl font-outfit font-bold mb-4">Confirmação de Documento</h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl">
              Você está prestes a assinar: <span className="text-white font-bold">{session?.documentVersion?.document?.title}</span>.
              Verifique os dados abaixo antes de prosseguir.
            </p>

            <div className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-6 lg:p-8 mb-8 text-left">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Colaborador</p>
                  <p className="text-xl font-bold font-outfit">{session?.employee?.fullName}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Matrícula</p>
                  <p className="text-xl font-bold font-mono">{session?.employee?.registration}</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep('pin')}
              className="w-full min-h-[80px] bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-2xl rounded-2xl transition-all shadow-2xl shadow-indigo-600/30 flex items-center justify-center gap-4 group active:scale-95"
            >
              Prosseguir para Assinatura
              <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        )}

        {/* ── STEP: PIN ── */}
        {step === 'pin' && (
          <div className={`w-full max-w-md bg-slate-900 border rounded-[2rem] p-8 lg:p-12 text-center shadow-2xl shadow-slate-950 transition-all ${pinError ? 'border-red-500 animate-pulse' : 'border-slate-800'}`}>
            <div className="w-20 h-20 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
              <Lock size={40} />
            </div>
            <h2 className="text-3xl font-outfit font-bold mb-2">Digite seu PIN</h2>
            <p className="text-slate-500 text-sm mb-4">Use o teclado abaixo para confirmar sua identidade.</p>

            {errorMsg && pinError && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 py-3 px-4 rounded-xl text-sm font-bold mb-4">
                ⚠ {errorMsg}
              </div>
            )}

            {/* PIN display */}
            <div className="flex gap-3 justify-center mb-8">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="w-16 h-16 bg-slate-950 border border-slate-800 rounded-2xl flex items-center justify-center">
                  {pin.length > i && <div className="w-4 h-4 bg-indigo-500 rounded-full"></div>}
                </div>
              ))}
            </div>

            {/* Numpad */}
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'C', 0, 'OK'].map((key) => (
                <button
                  key={key}
                  onClick={() => handlePinKey(key)}
                  className={`min-h-[72px] rounded-2xl text-2xl font-bold transition-all border active:scale-95 ${
                    key === 'OK'
                    ? 'bg-emerald-600 border-emerald-500 text-white hover:bg-emerald-500'
                    : key === 'C'
                    ? 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20'
                    : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP: SUCCESS ── */}
        {step === 'success' && (
          <div className="w-full bg-slate-900/40 border border-emerald-500/20 rounded-[2rem] p-10 lg:p-16 flex flex-col items-center text-center shadow-2xl shadow-emerald-500/10">
            <div className="w-32 h-32 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mb-8 border-2 border-emerald-500/30">
              <CheckCircle size={64} />
            </div>
            <h2 className="text-4xl lg:text-5xl font-outfit font-bold mb-4 text-emerald-400">Assinado com Sucesso!</h2>
            <p className="text-slate-400 text-xl mb-10 max-w-md">O documento foi processado e a evidência de auditoria foi gerada com sucesso.</p>

            <div className="w-full bg-slate-950/80 p-6 rounded-2xl border border-slate-800 text-left mb-10 flex gap-4">
              <History className="text-indigo-400 shrink-0 mt-1" size={24} />
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Hash SHA-256 de Evidência</p>
                <p className="text-xs font-mono text-indigo-400 break-all leading-relaxed">
                  {evidence?.integrityHash || 'Hash gerado e armazenado com sucesso'}
                </p>
              </div>
            </div>

            <button
              onClick={() => window.location.href = '/documents'}
              className="px-12 py-5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xl rounded-2xl transition-all min-h-[72px] active:scale-95"
            >
              ✓ Fechar Terminal
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto text-center pt-8 border-t border-slate-900">
        <p className="text-slate-700 text-[10px] uppercase font-bold tracking-widest">
          BridgeDoc Legal • Segurança e Validade Jurídica Industrial
        </p>
      </div>
    </div>
  );
}
