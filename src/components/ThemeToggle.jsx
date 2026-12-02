import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, currentTheme } from '../lib/theme';

export default function ThemeToggle({ className = 'icon-btn', withLabel = false }) {
  const [theme, setTheme] = useState(currentTheme);
  const next = theme === 'light' ? 'dark' : 'light';
  const label = next === 'light' ? 'Passer au thème clair' : 'Passer au thème sombre';
  return (
    <button
      type="button"
      className={className}
      aria-label={withLabel ? undefined : label}
      onClick={() => {
        applyTheme(next);
        setTheme(next);
      }}
    >
      {next === 'light' ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
      {withLabel && label}
    </button>
  );
}
