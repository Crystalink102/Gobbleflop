import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Utensils, Scale, Dumbbell,
  Target, BarChart3, Settings, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import { ThemeToggle } from './ThemeToggle';
import { NAV_ITEMS, SETTINGS_NAV } from '../../constants/theme';

// Map icon string names to components
const iconMap = {
  LayoutDashboard, Utensils, Scale, Dumbbell,
  Target, BarChart3, Settings,
} as const;

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`flex flex-col border-r border-[var(--border)] bg-[var(--bg-card)] transition-all ${
        collapsed ? 'w-16' : 'w-56'
      }`}
    >
      {/* Logo / App Name */}
      <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-4">
        <span className="text-2xl">🐸</span>
        {!collapsed && (
          <h1 className="text-lg font-bold text-purple-500">Gobbleflop</h1>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex flex-1 flex-col gap-1 p-2">
        {NAV_ITEMS.map(({ path, label, icon }) => {
          const Icon = iconMap[icon];
          return (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-purple-600 text-white'
                    : 'text-[var(--muted)] hover:bg-purple-500/10 hover:text-purple-400'
                }`
              }
            >
              <Icon size={20} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section: Settings + Theme + Collapse */}
      <div className="flex flex-col gap-2 border-t border-[var(--border)] p-2">
        <NavLink
          to={SETTINGS_NAV.path}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-purple-600 text-white'
                : 'text-[var(--muted)] hover:bg-purple-500/10 hover:text-purple-400'
            }`
          }
        >
          <Settings size={20} />
          {!collapsed && <span>Settings</span>}
        </NavLink>

        {!collapsed && (
          <div className="px-2">
            <ThemeToggle />
          </div>
        )}

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center rounded-lg p-2 text-[var(--muted)] hover:bg-purple-500/10 hover:text-purple-400 transition-colors"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </aside>
  );
}
