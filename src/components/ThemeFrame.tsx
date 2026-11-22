'use client';

import { useEffect, useRef } from 'react';

export const THEME_EVENT = 'skill-atlas-theme';

/** The theme in use: the visitor's choice, or else the system setting. */
function current(): 'light' | 'dark' {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** An embedded atlas page that follows the site's light or dark theme. */
export default function ThemeFrame({ title, src }: { title: string; src: string }) {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const send = (value: string) => frame.current?.contentWindow?.postMessage({ type: THEME_EVENT, value }, location.origin);
    const onToggle = (e: Event) => send((e as CustomEvent<string>).detail);
    window.addEventListener(THEME_EVENT, onToggle);
    return () => window.removeEventListener(THEME_EVENT, onToggle);
  }, []);

  return (
    <iframe
      ref={frame}
      className="embed-frame"
      title={title}
      src={src}
      onLoad={() => frame.current?.contentWindow?.postMessage({ type: THEME_EVENT, value: current() }, location.origin)}
    />
  );
}
