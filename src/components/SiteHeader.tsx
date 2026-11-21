'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from '@/components/ThemeToggle';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const LINKS = [
  { href: '/marketplace/', label: 'Marketplace' },
  { href: '/guide/', label: 'Guide' },
  { href: '/grades/', label: 'Grades' },
  { href: '/diagrams/', label: 'Diagrams' },
  { href: '/install/', label: 'Install' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/about/', label: 'About' },
];

/** The header on every page: the name, and links to the sections. The current section is marked. */
export default function SiteHeader() {
  const path = usePathname() ?? '/';
  return (
    <header className="topbar">
      <Link className="brand" href="/" aria-label="Home">
        <img src={`${BASE}/logo.svg`} alt="RLM Agent Skills" height={32} className="logo logo-light" />
        <img src={`${BASE}/logo-dark.svg`} alt="" aria-hidden="true" height={32} className="logo logo-dark" />
      </Link>
      <nav className="tabs" aria-label="Main">
        {LINKS.map((l) => {
          const current = path === l.href || (l.href !== '/' && path.startsWith(l.href.replace(/\/$/, '')));
          return (
            <Link key={l.href} href={l.href} aria-current={current ? 'page' : undefined}>
              {l.label}
            </Link>
          );
        })}
      </nav>
      <ThemeToggle />
    </header>
  );
}
