import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { api } from '../lib/api';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const data = await api.auth.login(email, password);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Falha na autenticação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900/10 rounded-full blur-[120px]"></div>

      <div className="w-full max-w-[440px] relative z-10">
        <div className="bg-slate-900/40 backdrop-blur-3xl border border-slate-800/50 rounded-[2.5rem] p-8 md:p-12 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)]">
          <div className="flex flex-col items-center mb-12">
            <div className="w-20 h-20 bg-linear-to-br from-indigo-500 to-indigo-700 rounded-3xl flex items-center justify-center shadow-[0_20px_40px_-8px_rgba(79,70,229,0.4)] mb-8 transform hover:scale-105 transition-transform duration-500">
              <Shield className="text-white" size={40} strokeWidth={1.5} />
            </div>
            <div className="text-center space-y-2">
              <h1 className="text-4xl font-outfit font-extrabold text-white tracking-tight">Acesso Restrito</h1>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-[240px] mx-auto">
                Sistema de Gestão Documental <br/>
                <span className="text-indigo-400 font-bold uppercase text-[11px] tracking-[0.2em] block mt-1">BridgeDoc Enterprise</span>
              </p>
            </div>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-xs py-3 px-4 rounded-xl text-center font-bold uppercase tracking-wider">
                {error}
              </div>
            )}
            <div className="space-y-5">
              <div className="group relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-all duration-300">
                  <Mail size={18} />
                </div>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail corporativo"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4.5 pl-14 pr-6 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 hover:border-slate-700 transition-all duration-300" />
              </div>
              <div className="group relative">
                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-all duration-300">
                  <Lock size={18} />
                </div>
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha"
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl py-4.5 pl-14 pr-6 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/10 hover:border-slate-700 transition-all duration-300" />
              </div>
            </div>
            <button disabled={loading}
              className="w-full bg-linear-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 disabled:from-slate-800 disabled:to-slate-800 text-white font-bold py-4.5 rounded-2xl transition-all duration-300 shadow-[0_12px_24px_-8px_rgba(79,70,229,0.4)] flex items-center justify-center gap-3 group">
              {loading ? <Loader2 className="animate-spin" size={20} /> : (<><span>Entrar no Sistema</span><ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>)}
            </button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-800/50 text-center">
            <button className="text-[11px] font-bold text-slate-500 uppercase tracking-[0.15em] hover:text-indigo-400 transition-colors duration-300">Esqueci minha senha</button>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center gap-2">
          <p className="text-slate-600 text-[11px] uppercase font-bold tracking-[0.2em]">v1.0.4 • Powered by Bridge Tecnologia</p>
        </div>
      </div>
    </div>
  );
}
