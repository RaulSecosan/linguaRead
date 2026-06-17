import { NavLink, Outlet } from 'react-router-dom';
import {
  BookOpen,
  Library,
  BookMarked,
  GraduationCap,
  BarChart3,
  Settings,
  Menu,
  X,
} from 'lucide-react';
import { useState } from 'react';
import clsx from 'clsx';
import { useSettingsStore } from '../store/settingsStore';
import { useEffect } from 'react';

const navItems = [
  { to: '/', icon: Library, label: 'Bibliotecă' },
  { to: '/vocabulary', icon: BookMarked, label: 'Vocabular' },
  { to: '/learning', icon: GraduationCap, label: 'Learning Mode' },
  { to: '/dashboard', icon: BarChart3, label: 'Statistici' },
  { to: '/settings', icon: Settings, label: 'Setări' },
];

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useSettingsStore((s) => s.theme);

  useEffect(() => {
    document.body.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <div className={clsx('flex h-full', theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-800')}>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="flex items-center gap-2 px-5 py-5 border-b border-slate-200 dark:border-slate-700">
          <BookOpen className="w-7 h-7 text-blue-600" />
          <span className="font-bold text-lg">LinguaRead</span>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                )
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-col flex-1 min-w-0">
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
          <div className="flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-600" />
            <span className="font-bold">LinguaRead</span>
          </div>
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {mobileOpen && (
          <nav className="md:hidden border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-2 space-y-1">
            {navItems.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium',
                    isActive ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'text-slate-600 dark:text-slate-300'
                  )
                }
              >
                <Icon className="w-5 h-5" />
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
