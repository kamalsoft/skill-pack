'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '@/components/icons';
import { GROUPS, groupName, staffPicks, type Skill } from '@/lib/skills';

const SAVED_KEY = 'skill-atlas-saved';
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const JSZIP_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
const BANDS = ['A', 'B', 'C', 'D'];
const GRADE_RANK: Record<string, number> = { 'A+': 0, A: 1, 'A-': 2, 'B+': 3, B: 4, 'B-': 5, 'C+': 6, C: 7, D: 8 };
const CARD_MIN = 250;
const GAP = 12;
// Fixed row heights let the list show only the rows on screen. The card and table CSS keep their content within these heights.
const GRID_ROW = 232;
const TABLE_ROW = 60;
const OVERSCAN = 4;

/** Saved skills live in this browser only. Storage can be unavailable (private mode), so failures are ignored. */
function readSaved(): Set<string> {
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}

function writeSaved(saved: Set<string>) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]));
  } catch {
    /* storage unavailable */
  }
}

function PickCard({ s }: { s: Skill }) {
  return (
    <Link href={`/marketplace/${s.id}/`} className="m-card staff">
      <span className="gchip" aria-label={`Grade ${s.grade ?? 'not graded'}`}>{s.grade ?? '—'}</span>
      <span className="m-title">{s.goal}</span>
      <span className="m-id">{s.id}</span>
    </Link>
  );
}

const gradeOf = (s: Skill) => GRADE_RANK[s.grade ?? ''] ?? 99;

type JSZipLike = new () => {
  file(name: string, data: Uint8Array): void;
  generateAsync(opts: { type: 'blob'; compression: 'DEFLATE' }): Promise<Blob>;
};
type JSZipReader = { files: Record<string, { dir: boolean; async(type: 'uint8array'): Promise<Uint8Array> }> };
type JSZipStatic = JSZipLike & { loadAsync(data: ArrayBuffer): Promise<JSZipReader> };

/** JSZip is loaded from cdnjs the first time a bulk download is made. */
function loadJSZip(): Promise<JSZipStatic> {
  const w = window as unknown as { JSZip?: JSZipStatic };
  if (w.JSZip) return Promise.resolve(w.JSZip);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = JSZIP_URL;
    script.onload = () => (w.JSZip ? resolve(w.JSZip) : reject(new Error('JSZip is missing')));
    script.onerror = () => reject(new Error('JSZip did not load'));
    document.head.appendChild(script);
  });
}

export default function MarketplaceBrowser({ skills }: { skills: Skill[] }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('all');
  const [band, setBand] = useState('all');
  const [walkOnly, setWalkOnly] = useState(false);
  const [helperOnly, setHelperOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState('grade');
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [cols, setCols] = useState(3);
  const [viewport, setViewport] = useState(600);
  const [scrollTop, setScrollTop] = useState(0);
  const [revision, setRevision] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // A group link from the marketplace header opens the list already filtered.
  useEffect(() => {
    setSaved(readSaved());
    const from = new URLSearchParams(window.location.search).get('group');
    if (from && GROUPS.some((g) => g.id === from)) setGroup(from);
  }, []);

  // Column count follows the width of the list panel.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setCols(Math.max(1, Math.floor((entry.contentRect.width + GAP) / (CARD_MIN + GAP))));
      setViewport(entry.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  function togglePick(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /** Bulk download: the picked skills' folders are merged into one zip, keeping each folder name. */
  async function downloadSelected() {
    const ids = [...picked];
    if (ids.length === 0) return;
    setBusy(true);
    setNote('');
    try {
      const JSZip = await loadJSZip();
      const out = new JSZip();
      for (const id of ids) {
        const res = await fetch(`${BASE}/downloads/${id}.zip`);
        if (!res.ok) throw new Error(`Could not fetch ${id}`);
        const zip = await JSZip.loadAsync(await res.arrayBuffer());
        for (const name of Object.keys(zip.files)) {
          const entry = zip.files[name];
          if (!entry.dir) out.file(name, await entry.async('uint8array'));
        }
      }
      const blob = await out.generateAsync({ type: 'blob', compression: 'DEFLATE' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `rlm-skills-${ids.length}.zip`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'The download failed.');
    } finally {
      setBusy(false);
    }
  }

  function toggleSaved(id: string) {
    setSaved((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      writeSaved(next);
      return next;
    });
  }

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = skills.filter(
      (s) =>
        (group === 'all' || s.group === group) &&
                (band === 'all' || (s.grade ?? '').startsWith(band)) &&
        (!walkOnly || s.walkthrough) &&
        (!helperOnly || s.helperScripts > 0) &&
        (!savedOnly || saved.has(s.id)) &&
        (!term || `${s.goal} ${s.id}`.toLowerCase().includes(term)),
    );
    const compare: Record<string, (a: Skill, b: Skill) => number> = {
      grade: (a, b) => gradeOf(a) - gradeOf(b) || Number(b.score ?? 0) - Number(a.score ?? 0),
      name: (a, b) => a.id.localeCompare(b.id),
      family: (a, b) => a.family.localeCompare(b.family),
    };
    return [...filtered].sort(compare[sort]);
  }, [skills, q, group, band, walkOnly, helperOnly, savedOnly, saved, sort]);

  // A new result set replays the entrance animation; scrolling within the same set does not.
  useEffect(() => {
    setRevision((r) => r + 1);
  }, [list]);

  const rowH = view === 'grid' ? GRID_ROW : TABLE_ROW;
  const rowCount = view === 'grid' ? Math.ceil(list.length / cols) : list.length;
  const totalHeight = rowCount * rowH;
  const firstRow = Math.max(0, Math.floor(scrollTop / rowH) - OVERSCAN);
  const lastRow = Math.min(rowCount - 1, Math.ceil((scrollTop + viewport) / rowH) + OVERSCAN);
  const visibleRows: number[] = [];
  for (let i = firstRow; i <= lastRow; i++) visibleRows.push(i);

  // Staff picks follow the group filter: every group when none is chosen, otherwise only the chosen group.
  const pickGroups = group === 'all' ? GROUPS : GROUPS.filter((g) => g.id === group);
  return (
    <div id="browse" className="browser">
      <section id="picks" className="picks" aria-labelledby="picks-title">
        <h2 id="picks-title">Staff picks</h2>
        <p className="section-note">The highest-graded skills in {group === 'all' ? 'each group' : 'this group'}.</p>
        {pickGroups.map((g) => (
          <div key={g.id} className="pick-row">
            <h3>{g.name}</h3>
            <div className="pick-grid">
              {staffPicks(g.id).map((s) => (
                <PickCard key={s.id} s={s} />
              ))}
            </div>
          </div>
        ))}
      </section>
      <div className="toolbar">
        <label className="search">
          <span className="sr-only">Search skills</span>
          <input type="search" placeholder="Search by goal or name" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
      </div>

      <div className="chips" role="group" aria-label="Group">
        <button type="button" className="chip" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>All</button>
        {GROUPS.map((g) => (
          <button key={g.id} type="button" className="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>
            {g.name}
          </button>
        ))}
      </div>

      <div className="filters">
        <label>
          Grade
          <select value={band} onChange={(e) => setBand(e.target.value)}>
            <option value="all">All grades</option>
            {BANDS.map((b) => (
              <option key={b} value={b}>{b} range</option>
            ))}
          </select>
        </label>
        <label>
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="grade">Grade (best first)</option>
            <option value="name">Name (A to Z)</option>
            <option value="family">Family</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={walkOnly} onChange={(e) => setWalkOnly(e.target.checked)} /> Has a walkthrough
        </label>
        <label className="check">
          <input type="checkbox" checked={helperOnly} onChange={(e) => setHelperOnly(e.target.checked)} /> Has helper scripts
        </label>
        <label className="check">
          <input type="checkbox" checked={savedOnly} onChange={(e) => setSavedOnly(e.target.checked)} /> Saved only ({saved.size})
        </label>
      </div>

      <div className="list-bar">
        <p className="count-note" aria-live="polite">
          {list.length} skills{note ? ` · ${note}` : ''}
        </p>
        <button type="button" className="bulk" disabled={picked.size === 0 || busy} onClick={downloadSelected}>
          {busy ? 'Preparing…' : `Download selected (${picked.size})`}
        </button>
        <div className="view-icons" role="group" aria-label="View">
          <button type="button" title="Cards" aria-label="Cards" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
            <Icon name="grid" size={18} />
          </button>
          <button type="button" title="Table" aria-label="Table" aria-pressed={view === 'table'} onClick={() => setView('table')}>
            <Icon name="table" size={18} />
          </button>
        </div>
      </div>

      {list.length === 0 && <p className="none">No skill matches. Clear the search or a filter.</p>}

      {/* One scrolling panel for both views. Only the rows on screen are rendered. */}
      <div ref={scrollRef} className="scroll-panel" tabIndex={0} aria-label={view === 'grid' ? 'Skill cards' : 'Skill table'} onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}>
        {view === 'table' && (
          <div className="v-head" role="row">
            <span role="columnheader">Skill</span>
            <span role="columnheader">Group</span>
            <span role="columnheader">Grade</span>
            <span role="columnheader">Steps</span>
            <span role="columnheader">Scripts</span>
            <span role="columnheader">Saved</span>
            <span role="columnheader">Download</span>
          </div>
        )}
        <div className="v-inner" style={{ height: totalHeight }} role={view === 'table' ? 'rowgroup' : undefined}>
          {visibleRows.map((index) => {
            if (view === 'grid') {
              const first = index * cols;
              const cards = list.slice(first, first + cols);
              return (
                <div
                  key={`${revision}-${index}`}
                  data-index={index}
                  className="v-row"
                  style={{ transform: `translateY(${index * rowH}px)`, height: rowH }}
                >
                  <div className="grid-row rise" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                    {cards.map((s) => (
                      <article key={s.id} className="m-card">
                        <div className="m-top">
                          <span className="gchip" aria-label={`Grade ${s.grade ?? 'not graded'}`}>{s.grade ?? '—'}</span>
                          <span className="m-acts">
                          <label className="pick"><input type="checkbox" checked={picked.has(s.id)} onChange={() => togglePick(s.id)} aria-label={`Select ${s.id}`} /></label>
                          <a className="dl-link" href={`${BASE}/downloads/${s.id}.zip`} download={`${s.id}.zip`}>.zip</a>
                          <button
                            type="button"
                            className={saved.has(s.id) ? 'save on' : 'save'}
                            aria-pressed={saved.has(s.id)}
                            onClick={() => toggleSaved(s.id)}
                          >
                            {saved.has(s.id) ? 'Saved' : 'Save'}
                          </button>
                          </span>
                        </div>
                        <Link href={`/marketplace/${s.id}/`} className="m-title">{s.goal}</Link>
                        <span className="m-id">{s.id}</span>
                        <div className="m-meta">
                          <span>{groupName(s)}</span>
                        </div>
                        <div className="m-stats">
                          <span>{s.steps} steps</span>
                          <span>{s.helperScripts} scripts</span>
                          {s.walkthrough && <span>Walkthrough</span>}
                          {s.notChecked && <span>Not-checked list</span>}
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              );
            }
            const s = list[index];
            return (
              <div
                key={`${revision}-${s.id}`}
                data-index={index}
                className="v-row v-line rise"
                role="row"
                style={{ transform: `translateY(${index * rowH}px)`, height: rowH }}
              >
                <span role="cell" className="v-skill">
                  <Link href={`/marketplace/${s.id}/`}>{s.goal}</Link>
                  <span className="m-id">{s.id}</span>
                </span>
                <span role="cell">{groupName(s)}</span>
                <span role="cell">{s.grade ?? '—'}</span>
                <span role="cell">{s.steps}</span>
                <span role="cell">{s.helperScripts}</span>
                <span role="cell">
                  <button type="button" className={saved.has(s.id) ? 'save on' : 'save'} aria-pressed={saved.has(s.id)} onClick={() => toggleSaved(s.id)}>
                    {saved.has(s.id) ? 'Saved' : 'Save'}
                  </button>
                </span>
                <span role="cell" className="m-acts">
                  <label className="pick"><input type="checkbox" checked={picked.has(s.id)} onChange={() => togglePick(s.id)} aria-label={`Select ${s.id}`} /></label>
                  <a className="dl-link" href={`${BASE}/downloads/${s.id}.zip`} download={`${s.id}.zip`}>.zip</a>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
