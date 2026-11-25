'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon, { type IconName } from '@/components/icons';
import ThemeToggle from '@/components/ThemeToggle';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const DOCK_KEY = 'skill-atlas-dock';

const LINKS: { href: string; label: string; icon: IconName }[] = [
  { href: '/marketplace/', label: 'Marketplace', icon: 'marketplace' },
  { href: '/guide/', label: 'Guide', icon: 'guide' },
  { href: '/grades/', label: 'Grades', icon: 'grades' },
  { href: '/', label: 'Home', icon: 'home' },
  { href: '/diagrams/', label: 'Diagrams', icon: 'diagrams' },
  { href: '/advisor/', label: 'Skill Advisor', icon: 'install' },
  { href: '/faq/', label: 'FAQ', icon: 'faq' },
  { href: '/about/', label: 'About', icon: 'about' },
];

type Dock = 'bottom' | 'top' | 'left' | 'right';
const DOCKS: Dock[] = ['bottom', 'top', 'left', 'right'];

/** The header (logo, theme, dock position) and the floating dock of section icons. */
export default function SiteHeader() {
  const path = usePathname() ?? '/';
  const [dock, setDock] = useState<Dock>('bottom');

  // The dock position is remembered in this browser; the layout reads it from the root element.
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(DOCK_KEY);
    } catch {
      /* storage unavailable */
    }
    if (saved && (DOCKS as string[]).includes(saved)) setDock(saved as Dock);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.dock = dock;
  }, [dock]);

  function choose(next: Dock) {
    setDock(next);
    try {
      localStorage.setItem(DOCK_KEY, next);
    } catch {
      /* storage unavailable: the choice lasts for this page only */
    }
  }

  return (
    <>
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Home">
          <img src={`${BASE}/logo.svg`} alt="Agent Skills Hub" height={32} className="logo logo-light" />
          <img src={`${BASE}/logo-dark.svg`} alt="" aria-hidden="true" height={32} className="logo logo-dark" />
        </Link>
        <div className="top-tools">
          <label className="dock-pick">
            <span className="sr-only">Dock position</span>
            <select value={dock} onChange={(e) => choose(e.target.value as Dock)}>
              <option value="bottom">Dock: bottom</option>
              <option value="top">Dock: top</option>
              <option value="left">Dock: left</option>
              <option value="right">Dock: right</option>
            </select>
          </label>
          <ThemeToggle />
        </div>
      </header>
      <nav className="dock" aria-label="Sections">
        {LINKS.map((l) => {
          const current = l.href === '/' ? path === '/' : path === l.href || path.startsWith(l.href.replace(/\/$/, ''));
          return (
            <Link
              key={l.href}
              href={l.href}
              data-label={l.label}
              aria-label={l.label}
              aria-current={current ? 'page' : undefined}
              className={l.icon === 'home' ? 'dock-home' : undefined}
            >
              <Icon name={l.icon} size={l.icon === 'home' ? 30 : 22} />
            </Link>
          );
        })}
      </nav>
    </>
  );
}
