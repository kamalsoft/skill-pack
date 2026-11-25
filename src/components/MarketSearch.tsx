'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export type MarketSkill = { id: string; goal: string; grade: string | null; group: string; groupLabel: string };

const BANDS = [
  { id: 'all', label: 'All grades' },
  { id: 'A', label: 'A+ to A-' },
  { id: 'B', label: 'B+ to B-' },
  { id: 'C', label: 'C+ to D' },
];
const LIMIT = 40;

/** Searches every skill and filters by grade band. Results are a short list, shown only once a search or filter is set. */
export default function MarketSearch({ skills }: { skills: MarketSkill[] }) {
  const [q, setQ] = useState('');
  const [band, setBand] = useState('all');

  const active = q.trim() !== '' || band !== 'all';
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return skills.filter((s) => {
      if (band !== 'all' && (s.grade ?? '')[0] !== band) return false;
      return !needle || s.goal.toLowerCase().includes(needle) || s.id.includes(needle);
    });
  }, [skills, q, band]);

  return (
    <div className="market-search">
      <div className="filter-row">
        <label className="search">
          <span className="sr-only">Search all skills</span>
          <input type="search" placeholder="Search all skills by goal or name" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="grade-pick">
          <span className="sr-only">Grade band</span>
          <select value={band} onChange={(e) => setBand(e.target.value)}>
            {BANDS.map((b) => (
              <option key={b.id} value={b.id}>{b.label}</option>
            ))}
          </select>
        </label>
      </div>
      {active && (
        <>
          <p className="note" aria-live="polite">
            {results.length} {results.length === 1 ? 'skill' : 'skills'}{results.length > LIMIT ? `, showing the first ${LIMIT}. Refine the search to see the rest.` : ''}
          </p>
          <ul className="result-list">
            {results.slice(0, LIMIT).map((s) => (
              <li key={s.id}>
                <Link href={`/marketplace/${s.id}/`}>
                  <span className="gr">{s.grade ?? '—'}</span>
                  <span className="goal">{s.goal}</span>
                  <span className="grp">{s.groupLabel}</span>
                </Link>
              </li>
            ))}
          </ul>
          {results.length === 0 && <p className="none">No skill matches. Try another word or grade band.</p>}
        </>
      )}
    </div>
  );
}
