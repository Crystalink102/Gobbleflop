import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import type { ThemeMode } from '../../../shared/types';

const options: { mode: ThemeMode; icon: typeof Sun; label: string }[] = [
  { mode: 'light', icon: Sun, label: 'Light' },
  { mode: 'dark', icon: Moon, label: 'Dark' },
  { mode: 'system', icon: Monitor, label: 'System' },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex gap-1 rounded-lg bg-[var(--bg-card)] p-1">
      {options.map(({ mode, icon: Icon, label }) => (
        <button
          key={mode}
          onClick={() => setTheme(mode)}
          title={label}
          className={`rounded-md p-1.5 transition-colors ${
            theme === mode
              ? 'bg-purple-600 text-white'
              : 'text-[var(--muted)] hover:text-[var(--text)]'
          }`}
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  );
}
