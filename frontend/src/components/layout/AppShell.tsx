import { NavLink, Outlet } from 'react-router-dom';
import clsx from 'clsx';
import { Icon, type IconName } from '../ui/Icon';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

const NAV: NavItem[] = [
  { to: '/', label: 'Home', icon: 'home' },
  { to: '/live', label: 'Live Emotion', icon: 'camera' },
  { to: '/companion', label: 'AI Companion', icon: 'chat' },
  { to: '/insights', label: 'Session Insights', icon: 'chart' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
];

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-accent-violet to-accent-blue text-white shadow-glow">
        <Icon name="logo" size={22} />
      </span>
      <div className="leading-tight">
        <div className="text-sm font-bold text-white">EmoSense AI</div>
        <div className="text-[11px] text-slate-400">Emotion-aware companion</div>
      </div>
    </div>
  );
}

function PrivacyBadge() {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-emerald-300/20 bg-emerald-300/[0.06] px-3 py-2 text-xs text-emerald-100/80">
      <Icon name="shield" size={16} className="text-emerald-300/80" />
      <span>On-device analysis · video never leaves your browser</span>
    </div>
  );
}

export default function AppShell() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1400px]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-8 border-r border-white/10 p-5 lg:flex">
        <Brand />
        <nav className="flex flex-col gap-1">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-white/[0.07] text-white shadow-glass'
                    : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                )
              }
            >
              <Icon name={item.icon} size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <PrivacyBadge />
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 px-4 pb-28 pt-6 sm:px-8 lg:pb-10">
          <div className="mx-auto w-full max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex items-stretch justify-around border-t border-white/10 bg-navy-900/90 backdrop-blur-xl lg:hidden">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition',
                isActive ? 'text-accent-violet' : 'text-slate-400'
              )
            }
          >
            <Icon name={item.icon} size={20} />
            {item.label.split(' ')[0]}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
