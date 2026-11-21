'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { GROUPS, groupName, groupOf, type Skill } from '@/lib/skills';

const SAVED_KEY = 'skill-atlas-saved';
const PAGE = 60;
const TIERS = ['premium', 'pro', 'essentials'] as const;
const BANDS = ['A', 'B', 'C', 'D'];
const GRADE_RANK: Record<string, number> = { 'A+': 0, A: 1, 'A-': 2, 'B+': 3, B: 4, 'B-': 5, 'C+': 6, C: 7, D: 8 };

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

const gradeOf = (s: Skill) => GRADE_RANK[s.grade ?? ''] ?? 99;

export default function MarketplaceBrowser({ skills }: { skills: Skill[] }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState('all');
  const [tier, setTier] = useState('all');
  const [band, setBand] = useState('all');
  const [walkOnly, setWalkOnly] = useState(false);
  const [helperOnly, setHelperOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState('grade');
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [limit, setLimit] = useState(PAGE);

  // A group link from the marketplace header opens the list already filtered.
  useEffect(() => {
    setSaved(readSaved());
    const from = new URLSearchParams(window.location.search).get('group');
    if (from && GROUPS.some((g) => g.id === from)) setGroup(from);
  }, []);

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
        (group === 'all' || groupOf(s.family) === group) &&
        (tier === 'all' || s.tier === tier) &&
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
      tier: (a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier),
    };
    return [...filtered].sort(compare[sort]);
  }, [skills, q, group, tier, band, walkOnly, helperOnly, savedOnly, saved, sort]);

  const shown = list.slice(0, limit);

  return (
    <div id="browse" className="browser">
      <div className="toolbar">
        <label className="search">
          <span className="sr-only">Search skills</span>
          <input
            type="search"
            placeholder="Search by goal or name"
            autoComplete="off"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setLimit(PAGE);
            }}
          />
        </label>
        <div className="seg" role="group" aria-label="View">
          <button type="button" aria-pressed={view === 'grid'} onClick={() => setView('grid')}>Cards</button>
          <button type="button" aria-pressed={view === 'table'} onClick={() => setView('table')}>Table</button>
        </div>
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
          Tier
          <select value={tier} onChange={(e) => setTier(e.target.value)}>
            <option value="all">All tiers</option>
            {TIERS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </label>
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
            <option value="tier">Tier</option>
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

      <p className="count-note" aria-live="polite">
        {shown.length} of {list.length} skills
      </p>

      {list.length === 0 && <p className="none">No skill matches. Clear the search or a filter.</p>}

      {view === 'grid' ? (
        <div className="grid">
          {shown.map((s) => (
            <article key={s.id} className="m-card">
              <div className="m-top">
                <span className="gchip" aria-label={`Grade ${s.grade ?? 'not graded'}`}>{s.grade ?? '—'}</span>
                <button
                  type="button"
                  className={saved.has(s.id) ? 'save on' : 'save'}
                  aria-pressed={saved.has(s.id)}
                  onClick={() => toggleSaved(s.id)}
                >
                  {saved.has(s.id) ? 'Saved' : 'Save'}
                </button>
              </div>
              <Link href={`/marketplace/${s.id}/`} className="m-title">{s.goal}</Link>
              <span className="m-id">{s.id}</span>
              <div className="m-meta">
                <span className={`tier t-${s.tier}`}>{s.tier}</span>
                <span>{groupName(s.family)}</span>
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
      ) : (
        <div className="tbl-scroll">
          <table className="m-table">
            <thead>
              <tr>
                <th scope="col">Skill</th>
                <th scope="col">Group</th>
                <th scope="col">Tier</th>
                <th scope="col">Grade</th>
                <th scope="col">Steps</th>
                <th scope="col">Scripts</th>
                <th scope="col">Saved</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => (
                <tr key={s.id}>
                  <td><Link href={`/marketplace/${s.id}/`}>{s.goal}</Link><br /><span className="m-id">{s.id}</span></td>
                  <td>{groupName(s.family)}</td>
                  <td><span className={`tier t-${s.tier}`}>{s.tier}</span></td>
                  <td>{s.grade ?? '—'}</td>
                  <td>{s.steps}</td>
                  <td>{s.helperScripts}</td>
                  <td>
                    <button type="button" className={saved.has(s.id) ? 'save on' : 'save'} aria-pressed={saved.has(s.id)} onClick={() => toggleSaved(s.id)}>
                      {saved.has(s.id) ? 'Saved' : 'Save'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {list.length > limit && (
        <div className="more-row">
          <button type="button" className="more" onClick={() => setLimit(limit + PAGE)}>
            Show {Math.min(PAGE, list.length - limit)} more ({list.length - limit} left)
          </button>
        </div>
      )}
    </div>
  );
}
