'use client';

import { useEffect, useState } from 'react';
import Icon from '@/components/icons';

const KEY = 'skill-atlas-theme';
type Mode = 'light' | 'dark';

/** The theme in use: the visitor's choice, or else the system setting. */
function current(): Mode {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Switches between light and dark, and remembers the choice in this browser. */
export default function ThemeToggle() {
  const [mode, setMode] = useState<Mode>('light');

  useEffect(() => {
    setMode(current());
  }, []);

  function toggle() {
    const next: Mode = mode === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: the choice lasts for this page only */
    }
    setMode(next);
    window.dispatchEvent(new CustomEvent('skill-atlas-theme', { detail: next }));
  }

  return (
    <button
      type="button"
      className="theme-btn"
      onClick={toggle}
      title={`Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`}
      aria-label={`Switch to ${mode === 'dark' ? 'light' : 'dark'} theme`}
    >
      <Icon name={mode === 'dark' ? 'sun' : 'moon'} />
    </button>
  );
}
