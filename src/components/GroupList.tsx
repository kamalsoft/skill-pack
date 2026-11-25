'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';

export type GroupSkill = { id: string; goal: string; grade: string | null; steps: number };

/** A plain, searchable list of one group's skills. No virtual list: a group is small enough to render at once. */
export default function GroupList({ skills }: { skills: GroupSkill[] }) {
  const [q, setQ] = useState('');
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return skills.filter((s) => !needle || s.goal.toLowerCase().includes(needle) || s.id.includes(needle));
  }, [skills, q]);

  return (
    <div className="group-list">
      <label className="search">
        <span className="sr-only">Search this group</span>
        <input type="search" placeholder="Search this group" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      <p className="note" aria-live="polite">{shown.length} of {skills.length} skills</p>
      <ul className="plain-list">
        {shown.map((s) => (
          <li key={s.id}>
            <Link href={`/marketplace/${s.id}/`}>
              <span className="gr">{s.grade ?? '—'}</span>
              <span className="goal">{s.goal}</span>
              <span className="m-id">{s.id}</span>
            </Link>
          </li>
        ))}
      </ul>
      {shown.length === 0 && <p className="none">No skill matches. Clear the search.</p>}
    </div>
  );
}
