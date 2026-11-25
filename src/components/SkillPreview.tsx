'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export type PreviewSkill = { id: string; goal: string; grade: string | null };

type Detail = {
  id: string;
  goal: string;
  grade: { grade: string; score: string | null } | null;
  steps: unknown;
  protocol: { title: string; text: string }[];
  files: string[];
  notChecked: boolean;
};

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** A ring that fills by score out of 5, with the grade letter in its centre. */
function GradeRing({ grade, score, accent }: { grade: string | null; score: string | null; accent: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const frac = Math.min(1, Math.max(0, Number(score ?? 0) / 5));
  return (
    <svg className="grade-ring" width="92" height="92" viewBox="0 0 92 92" role="img" aria-label={`Grade ${grade ?? 'not graded'}${score ? `, score ${score} of 5` : ''}`}>
      <circle cx="46" cy="46" r={r} fill="none" stroke="var(--line)" strokeWidth="7" />
      <circle cx="46" cy="46" r={r} fill="none" stroke={accent} strokeWidth="7" strokeLinecap="round"
        strokeDasharray={`${c * frac} ${c}`} transform="rotate(-90 46 46)" />
      <text x="46" y="48" textAnchor="middle" className="ring-letter">{grade ?? '—'}</text>
      <text x="46" y="63" textAnchor="middle" className="ring-score">{score ? `${score}/5` : 'design'}</text>
    </svg>
  );
}

/** Shows what a skill does before it is chosen: its grade, its steps and its checks. Loaded from public/skills on demand. */
export default function SkillPreview({
  skill, accent, areaName, selected, onToggle,
}: {
  skill: PreviewSkill;
  accent: string;
  areaName: string;
  selected: boolean;
  onToggle: () => void;
}) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    setDetail(null);
    setFailed(false);
    fetch(`${BASE}/skills/${skill.id}.json`)
      .then((r) => { if (!r.ok) throw new Error('missing'); return r.json(); })
      .then((d: Detail) => { if (live) setDetail(d); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [skill.id]);

  return (
    <article className="preview" style={{ ['--accent' as string]: accent }} aria-live="polite">
      <header className="preview-head">
        <GradeRing grade={skill.grade} score={detail?.grade?.score ?? null} accent={accent} />
        <div>
          <span className="preview-area">{areaName}</span>
          <h3>{skill.goal}</h3>
          <code className="preview-id">{skill.id}</code>
        </div>
      </header>

      {failed && <p className="note">The steps for this skill could not be loaded. Open its page to read them.</p>}
      {!detail && !failed && <p className="note">Loading the steps…</p>}

      {detail && (
        <>
          <p className="preview-meta">{detail.protocol.length} steps · {detail.files.length} bundled files{detail.notChecked ? ' · lists what it does not check' : ''}</p>
          <ol className="timeline">
            {detail.protocol.map((st, i) => (
              <li key={i}>
                <span className="dot">{i + 1}</span>
                <div>
                  <b>{st.title}</b>
                  <p>{st.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </>
      )}

      <div className="preview-actions">
        <button type="button" className={selected ? 'bulk' : 'bulk ghost'} onClick={onToggle}>
          {selected ? 'Added to my skills' : 'Add to my skills'}
        </button>
        <Link className="linkish strong" href={`/marketplace/${skill.id}/`}>Full page</Link>
      </div>
    </article>
  );
}
