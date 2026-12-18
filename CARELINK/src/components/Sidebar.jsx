import { useState } from 'react';
import { NavLink,useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CareLinkSymbol from './CareLinkSymbol';
import {
  LayoutDashboard,
  Activity,
  FileText,
  LogOut,
  X,
  UserCircle2,
  CalendarDays,
  UserPen,
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();

  if (!isOpen) return null;

  //Inside Sidebar():
  const navItems = [
    { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
    { to: '/vitals', label: 'Vitals Log', Icon: Activity },
    { to: '/medical-history', label: 'Medical History', Icon: FileText },
    { to: '/dose-calendar', label: 'Dose Calendar', Icon: CalendarDays },
    { to: '/profile', label: 'Care Profile', Icon: UserCircle2 },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wide transition-all duration-200 ${
      isActive
        ? 'bg-white text-emerald-950 shadow-[0_4px_14px_rgba(255,255,255,0.25)]'
        : 'text-emerald-100 hover:bg-white/15 hover:text-white'
    }`;

  return (
    <div className="no-print fixed inset-0 z-50 flex">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      <aside className="relative z-10 w-72 max-w-[85vw] h-full border-r border-white/15 bg-emerald-950/95 backdrop-blur-xl text-white p-4 flex flex-col justify-between shadow-2xl">
        <div>
          <div className="flex items-center justify-between gap-2 pb-5 border-b border-white/15">
            <div className="flex items-center gap-2.5 min-w-0">
               <button
              type="button"
              onClick={onClose}
              title="Close sidebar"
              className="p-2 rounded-lg text-emerald-200 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <CareLinkSymbol />
            </button>
              <div className="leading-none truncate">
                <span className="block text-lg font-black tracking-tight text-white truncate">
                  MedRemind!
                </span>
                <span className="block text-[10px] font-extrabold uppercase tracking-[0.18em] text-emerald-300 mt-0.5 truncate">
                  CareLink Health
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              title="Close sidebar"
              className="p-2 rounded-lg text-emerald-200 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="mt-5 flex flex-col gap-1.5">
            {navItems.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={onClose}
                className={linkClass}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-white/15 flex flex-col gap-3">
          <div className="flex items-center gap-2.5 rounded-xl bg-white/10 border border-white/15 px-3 py-2.5 min-w-0">
            <UserCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-white truncate">
                {currentUser?.displayName || 'CareLink Member'}
              </p>
              <p className="text-[11px] text-emerald-200 truncate">
                {currentUser?.email || 'Active account'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
            onClose?.();
           navigate('/account-profile');
              }}
           className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 border border-emerald-400/25 text-white text-xs font-extrabold uppercase tracking-wide transition-all cursor-pointer"
          >
             <UserPen className="w-4 h-4 shrink-0" />
            <span>Edit Profile</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onClose?.();
              logout();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-neutral-900 hover:bg-emerald-700 text-white text-xs font-extrabold uppercase tracking-wide shadow transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Log Out</span>
          </button>
        </div>
      </aside>
    </div>
  );
}