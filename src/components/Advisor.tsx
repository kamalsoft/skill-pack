'use client';

import { useEffect, useMemo, useState } from 'react';
import { GROUPS, type Group } from '@/lib/skills';
import { getSkillBundle } from '@/lib/zip';

export type AdvisorSkill = { id: string; goal: string; group: Group; grade: string | null };

/** What each group is for, in plain words. The group names stay as the catalogue uses them. */
const PURPOSE: Record<Group, string> = {
  engineering: 'Everyday code quality: design, errors, concurrency and clear code.',
  review: 'Check a change before it merges, and that it does what was asked.',
  security: 'Find weaknesses in sign-in, input, sessions and secrets.',
  gates: 'Rules a change must pass in the pipeline before it can ship.',
  vulnerability: 'Rank, track and fix known vulnerabilities.',
  compliance: 'Gather evidence and check controls for an audit.',
  ops: 'Keep services running: pipelines, deployments, infrastructure and operations.',
  web: 'Web apps in the browser: headers, caching, forms and speed.',
  dotnet: 'Build and review .NET and ASP.NET applications.',
  languages: 'Review code written in a specific programming language.',
};

const BANDS = [
  { id: 'all', label: 'All grades' },
  { id: 'A', label: 'A+ to A-' },
  { id: 'B', label: 'B+ to B-' },
  { id: 'C', label: 'C+ to D' },
];

/** The Skill Advisor: start from a goal, or browse; collect the chosen skills into one zip. */
export default function Advisor({ skills }: { skills: AdvisorSkill[] }) {
  const [q, setQ] = useState('');
  const [group, setGroup] = useState<'all' | Group>('all');
  const [band, setBand] = useState('all');
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  // A skill page links here with ?add=<id>, so that skill starts ticked.
  useEffect(() => {
    const ids = (new URLSearchParams(window.location.search).get('add') ?? '').split(',').filter(Boolean);
    const known = new Set(skills.map((s) => s.id));
    const valid = ids.filter((id) => known.has(id));
    if (valid.length) setPicked((prev) => new Set([...prev, ...valid]));
  }, [skills]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return skills.filter((s) => {
      if (group !== 'all' && s.group !== group) return false;
      if (band !== 'all' && (s.grade ?? '')[0] !== band) return false;
      return !needle || s.goal.toLowerCase().includes(needle) || s.id.includes(needle);
    });
  }, [skills, q, group, band]);

  const basket = useMemo(() => skills.filter((s) => picked.has(s.id)), [skills, picked]);

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /** Adds every skill in a group, or removes them if they are all already chosen. */
  function toggleGroup(g: Group) {
    const ids = skills.filter((s) => s.group === g).map((s) => s.id);
    setPicked((prev) => {
      const next = new Set(prev);
      const allIn = ids.every((id) => next.has(id));
      for (const id of ids) {
        if (allIn) next.delete(id);
        else next.add(id);
      }
      return next;
    });
  }

  function selectShown() {
    setPicked((prev) => {
      const next = new Set(prev);
      for (const s of shown) next.add(s.id);
      return next;
    });
  }

  async function getMine() {
    const ids = [...picked];
    if (ids.length === 0) return;
    setBusy(true);
    setNote('');
    try {
      await getSkillBundle(ids);
    } catch (err) {
      setNote(err instanceof Error ? err.message : 'Your skills could not be collected.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="advisor">
      <section className="advisor-goals" aria-labelledby="goals-title">
        <h2 id="goals-title">What do you need help with?</h2>
        <p className="note">Add a whole area at once, or browse below and pick single skills.</p>
        <div className="goal-cards">
          {GROUPS.map((g) => {
            const total = skills.filter((s) => s.group === g.id).length;
            if (total === 0) return null;
            const chosen = skills.filter((s) => s.group === g.id && picked.has(s.id)).length;
            const all = chosen === total;
            return (
              <article key={g.id} className="goal-card">
                <h3>{g.name}</h3>
                <p>{PURPOSE[g.id]}</p>
                <div className="goal-foot">
                  <span className="count">{chosen} of {total} chosen</span>
                  <button type="button" className="linkish strong" onClick={() => toggleGroup(g.id)}>
                    {all ? 'Remove all' : 'Add all'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="advisor-layout">
        <div className="advisor-list">
          <h2 id="pick">Browse and pick</h2>
          <label className="search">
            <span className="sr-only">Search skills</span>
            <input type="search" placeholder="Search by goal or name" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <div className="kit-filters">
            <div className="chips" role="group" aria-label="Category">
              <button type="button" className="chip" aria-pressed={group === 'all'} onClick={() => setGroup('all')}>All areas</button>
              {GROUPS.map((g) => (
                <button key={g.id} type="button" className="chip" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>{g.name}</button>
              ))}
            </div>
            <div className="kit-tools">
              <label className="grade-pick">
                <span className="sr-only">Grade band</span>
                <select value={band} onChange={(e) => setBand(e.target.value)}>
                  {BANDS.map((b) => (
                    <option key={b.id} value={b.id}>{b.label}</option>
                  ))}
                </select>
              </label>
              <span className="note">{shown.length} shown</span>
              <button type="button" className="linkish" disabled={shown.length === 0} onClick={selectShown}>Select all shown</button>
            </div>
          </div>
          {shown.length === 0 && <p className="none">No skill matches these filters.</p>}
          <ul className="kit-list">
            {shown.map((s) => (
              <li key={s.id}>
                <label>
                  <input type="checkbox" checked={picked.has(s.id)} onChange={() => toggle(s.id)} />
                  <span className="kit-goal">{s.goal}</span>
                  <span className="kit-id">{s.id}</span>
                  {s.grade && <span className="kit-grade">{s.grade}</span>}
                </label>
              </li>
            ))}
          </ul>
        </div>

        <aside className="kit-basket" aria-labelledby="basket-title">
          <h2 id="basket-title">My skills <span className="count">{basket.length}</span></h2>
          {basket.length === 0 ? (
            <p className="note">Nothing chosen yet. Add an area above, or tick skills in the list.</p>
          ) : (
            <ul className="basket-list">
              {basket.map((s) => (
                <li key={s.id}>
                  <span>{s.id}</span>
                  <button type="button" onClick={() => toggle(s.id)} aria-label={`Remove ${s.id}`}>Remove</button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="bulk" disabled={basket.length === 0 || busy} onClick={getMine}>
            {busy ? 'Preparing…' : `Get my skills (${basket.length})`}
          </button>
          {basket.length > 0 && <button type="button" className="linkish" onClick={() => setPicked(new Set())}>Clear my skills</button>}
          {note && <p className="note" role="status">{note}</p>}
        </aside>
      </div>
    </div>
  );
}
