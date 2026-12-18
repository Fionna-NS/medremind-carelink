import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CareLinkSymbol from './CareLinkSymbol';
import { LayoutDashboard, Activity, FileText, LogOut, PanelLeftOpen } from 'lucide-react';

export default function Navbar({onOpenSidebar}) {
  const { currentUser, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold uppercase tracking-wide transition-all duration-200 ${
      isActive
        ? 'bg-white text-emerald-950 shadow-[0_4px_14px_rgba(255,255,255,0.28)] scale-[1.02]'
        : 'text-emerald-100 hover:bg-white/15 hover:text-white'
    }`;

  return (
    <header className="no-print relative z-10 border-b border-white/15 bg-emerald-950/55 backdrop-blur-xl shadow-lg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-18 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Custom Brand Logo Lockup */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            title="Open sidebar"
            arial-label="Open sidebar"
            className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white border border-white/15 transition cursor-pointer"
          >
            
          
          
            <CareLinkSymbol />
          </button>
          <div className="leading-none">
            <span className="block text-xl sm:text-2xl font-black tracking-tight text-white drop-shadow">
              MedRemind!
            </span>
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.2em] text-emerald-300 mt-0.5">
              CareLink Health
            </span>
          </div>
          
        </div>

        <nav className="flex items-center gap-1.5 bg-white/10 p-1 rounded-xl border border-white/10">
          <NavLink to="/dashboard" className={linkClass}>
            <LayoutDashboard className="w-3.5 h-3.5" />
            Dashboard
          </NavLink>
          <NavLink to="/vitals" className={linkClass}>
            <Activity className="w-3.5 h-3.5" />
            Vitals Log
          </NavLink>
          <NavLink to="/medical-history" className={linkClass}>
            <FileText className="w-3.5 h-3.5" />
            Medical History
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <span className="hidden md:inline text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-emerald-100">
            {currentUser?.displayName || currentUser?.email}
          </span>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-neutral-900 hover:bg-emerald-700 text-white text-xs font-extrabold uppercase tracking-wide shadow transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Log Out
          </button>
        </div>
      </div>
    </header>
  );
}