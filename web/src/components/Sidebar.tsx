import { useNavigate, useLocation } from 'react-router-dom';
import { 
  BarChart3, FileText, Shield, Users, History, LogOut 
} from 'lucide-react';
import { logout, getUser } from '../lib/api';

const navItems = [
  { path: '/dashboard', label: 'Painel Geral', icon: BarChart3 },
  { path: '/employees', label: 'Colaboradores', icon: Users },
  { path: '/documents', label: 'Documentos', icon: FileText },
  { path: '/users', label: 'Usuários de Sistema', icon: Shield },
  { path: '/audit', label: 'Auditoria', icon: History },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 flex flex-col z-50">
      <div className="p-8 pb-4">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <Shield className="text-white" size={24} />
          </div>
          <div>
            <h1 className="font-outfit font-bold text-lg leading-tight tracking-tight">
              BridgeDoc <span className="text-indigo-500">Legal</span>
            </h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Enterprise DMS</p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                  isActive
                  ? 'bg-indigo-600/10 text-indigo-400 font-bold'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <item.icon size={20} className={isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400 transition-colors'} />
                <span className="text-sm">{item.label}</span>
                {isActive && <div className="ml-auto w-1 h-4 bg-indigo-500 rounded-full" />}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto p-8 border-t border-slate-800/50">
        {user && (
          <div className="mb-4 px-4">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">{user.role}</p>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-red-400 transition-colors group"
        >
          <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-bold uppercase tracking-wider">Sair</span>
        </button>
      </div>
    </aside>
  );
}
