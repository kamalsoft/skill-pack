'use client';

import { useEffect, useMemo, useState } from 'react';
import { TOPICS } from '@/lib/topics';
import { type Group } from '@/lib/skills';
import { getSkillBundle } from '@/lib/zip';
import SkillPreview from '@/components/SkillPreview';

export type AdvisorSkill = { id: string; goal: string; group: Group; grade: string | null };

const ALL = 'all';
const STORE_KEY = 'skill-advisor-session';

/** The session is kept in this browser, so your choices survive visits to other pages. Storage can be blocked; then it simply does not persist. */
type Session = { picked: string[]; topic: string | null; preview: string | null };

function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function writeSession(value: Session) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(value));
  } catch {
    /* storage unavailable: nothing is kept */
  }
}
const DEFAULT_ACCENT = '#1d4ed8';

/** The wizard: search or pick a category, click a skill to preview it, tick what you need, and get one zip. */
export default function Advisor({ skills }: { skills: AdvisorSkill[] }) {
  const [q, setQ] = useState('');
  const [topic, setTopic] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [ready, setReady] = useState(false);

  // Restore the saved session, then apply a skill page's ?add=<id> on top of it.
  useEffect(() => {
    const known = new Set(skills.map((s) => s.id));
    const saved = readSession();
    if (saved) {
      setPicked(new Set(saved.picked.filter((id) => known.has(id))));
      setTopic(saved.topic);
      setPreview(saved.preview && known.has(saved.preview) ? saved.preview : null);
    }
    const ids = (new URLSearchParams(window.location.search).get('add') ?? '').split(',').filter((id) => known.has(id));
    if (ids.length) {
      setPicked((prev) => new Set([...prev, ...ids]));
      setPreview(ids[0]);
    }
    setReady(true);
  }, [skills]);

  // Save every change, once the saved session has been read.
  useEffect(() => {
    if (!ready) return;
    writeSession({ picked: [...picked], topic, preview });
  }, [ready, picked, topic, preview]);

  const topicList = useMemo(() => {
    return [
      ...TOPICS.map((t) => ({ id: t.id, label: t.label, hint: t.hint, accent: t.accent, items: skills.filter(t.test) })),
      { id: ALL, label: 'All skills', hint: 'Every skill, in one list', accent: DEFAULT_ACCENT, items: skills },
    ];
  }, [skills]);

  /** The accent of a skill is the colour of the first category it belongs to. */
  const accentOf = (s: AdvisorSkill) => TOPICS.find((t) => t.test(s))?.accent ?? DEFAULT_ACCENT;

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    return skills.filter((s) => s.goal.toLowerCase().includes(needle) || s.id.includes(needle)).slice(0, 25);
  }, [skills, q]);

  const current = topicList.find((t) => t.id === topic) ?? null;
  const basket = useMemo(() => skills.filter((s) => picked.has(s.id)), [skills, picked]);
  const previewSkill = preview ? skills.find((s) => s.id === preview) ?? null : null;

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  /** Adds every skill in the current category, or removes them if all are already chosen. */
  function toggleTopic() {
    if (!current) return;
    const ids = current.items.map((s) => s.id);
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

  function renderRows(items: AdvisorSkill[]) {
    return (
      <ul className="kit-list">
        {items.map((s) => (
          <li key={s.id} className={preview === s.id ? 'on' : undefined} style={{ ['--accent' as string]: accentOf(s) }}>
            <input type="checkbox" checked={picked.has(s.id)} onChange={() => toggle(s.id)} aria-label={`Choose ${s.id}`} />
            <button type="button" className="row-goal" onClick={() => setPreview(s.id)} aria-pressed={preview === s.id}>
              <span className="kit-goal">{s.goal}</span>
              <span className="kit-id">{s.id}</span>
            </button>
            {s.grade && <span className="kit-grade">{s.grade}</span>}
          </li>
        ))}
      </ul>
    );
  }

  let body;
  if (q.trim()) {
    body = (
      <>
        <p className="note" aria-live="polite">{results.length} match{results.length === 1 ? '' : 'es'} for &ldquo;{q.trim()}&rdquo;</p>
        {renderRows(results)}
        {results.length === 0 && <p className="none">Nothing matches. Try a category below.</p>}
      </>
    );
  } else if (!current) {
    body = (
      <>
        <p className="note">Pick the area that fits your task.</p>
        <div className="topic-grid">
          {topicList.map((t) => (
            <button key={t.id} type="button" className="topic-tile" style={{ ['--accent' as string]: t.accent }} onClick={() => setTopic(t.id)}>
              <span className="tile-bar" aria-hidden="true" />
              <b>{t.label}</b>
              <span>{t.hint}</span>
              <span className="count">{t.items.length} skills</span>
            </button>
          ))}
        </div>
      </>
    );
  } else {
    const chosen = current.items.filter((s) => picked.has(s.id)).length;
    const all = current.items.length > 0 && chosen === current.items.length;
    body = (
      <>
        <div className="topic-head" style={{ ['--accent' as string]: current.accent }}>
          <button type="button" className="linkish strong" onClick={() => setTopic(null)}>&larr; All categories</button>
          <h3>{current.label}</h3>
          <button type="button" className="linkish strong" onClick={toggleTopic}>{all ? 'Remove all' : `Add all ${current.items.length}`}</button>
        </div>
        <p className="note">{current.hint}. {chosen} of {current.items.length} chosen.</p>
        {renderRows(current.items)}
      </>
    );
  }

  return (
    <div className="advisor">
      {/* Always in view while the page scrolls, so the selections are never hidden below a long preview. */}
      <div className="my-bar" role="region" aria-label="My skills">
        <b className="my-count">My skills <span className="count">{basket.length}</span></b>
        {basket.length === 0 ? (
          <span className="note">Nothing chosen yet. Search, or pick a category and tick skills.</span>
        ) : (
          <ul className="my-chips">
            {basket.map((s) => (
              <li key={s.id}>
                <span>{s.id}</span>
                <button type="button" onClick={() => toggle(s.id)} aria-label={`Remove ${s.id}`}>&times;</button>
              </li>
            ))}
          </ul>
        )}
        <div className="my-actions">
          {basket.length > 0 && <button type="button" className="linkish" onClick={() => setPicked(new Set())}>Clear</button>}
          <button type="button" className="bulk" disabled={basket.length === 0 || busy} onClick={getMine}>
            {busy ? 'Preparing…' : `Get my skills (${basket.length})`}
          </button>
        </div>
        {note && <p className="note my-note" role="status">{note}</p>}
      </div>

      <div className="advisor-layout">
        <div className="advisor-list">
          <label className="search big">
            <span className="sr-only">Search for a skill, for example memory</span>
            <input type="search" placeholder="Search a skill, for example memory" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          {body}
        </div>

        <div className="advisor-side">
          {previewSkill ? (
            <SkillPreview
              key={previewSkill.id}
              skill={previewSkill}
              accent={accentOf(previewSkill)}
              areaName={TOPICS.find((t) => t.test(previewSkill))?.label ?? 'Skill'}
              selected={picked.has(previewSkill.id)}
              onToggle={() => toggle(previewSkill.id)}
            />
          ) : (
            <div className="preview-empty">
              <b>Preview a skill</b>
              <p className="note">Click a skill to see its grade, its steps and what it checks, before you choose it.</p>
            </div>
          )}


        </div>
      </div>
    </div>
  );
}
