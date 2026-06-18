import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Search, MessageSquare, Wrench,
  Upload, FileText, Home, BookOpen, LogOut, Menu, X,
} from 'lucide-react';
import DarkModeToggle from './DarkModeToggle';
import { logout } from '../utils/auth';

const links = [
  { to: '/dashboard', label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/search',    label: 'Search Papers', icon: Search },
  { to: '/chat',      label: 'AI Chat',       icon: MessageSquare },
  { to: '/tools',     label: 'AI Tools',      icon: Wrench },
  { to: '/upload',    label: 'Upload PDF',    icon: Upload },
  { to: '/docs',      label: 'Doc Space',     icon: FileText },
];

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ` +
    (isActive
      ? 'bg-violet-600 text-white'
      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700');

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-slate-200 dark:border-slate-700">
        <BookOpen className="text-violet-600" size={22} />
        <span className="font-bold text-slate-800 dark:text-white text-base leading-tight">
          ResearchHub AI
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <NavLink to="/" className={navClass} end>
          <Home size={16} />
          Home
        </NavLink>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={navClass}>
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-slate-200 dark:border-slate-700 space-y-1">
        <DarkModeToggle />
        <button
          onClick={() => logout()}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors w-full"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="lg:hidden fixed top-3 left-3 z-50 p-2 rounded-lg bg-white dark:bg-slate-800 shadow border border-slate-200 dark:border-slate-700"
        onClick={() => setOpen(o => !o)}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {open && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <aside
        className={`lg:hidden fixed left-0 top-0 h-full w-60 z-50 bg-white dark:bg-slate-800 shadow-xl transform transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-60 shrink-0 h-screen sticky top-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700">
        <SidebarContent />
      </aside>
    </>
  );
}
