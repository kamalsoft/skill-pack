import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteFooter from '@/components/SiteFooter';
import ThemeFrame from '@/components/ThemeFrame';
import { GRADE_ORDER, groupName, skills } from '@/lib/skills';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const DETAILS_DIR = join(process.cwd(), 'public', 'skills');

export function generateStaticParams() {
  return skills.map((s) => ({ id: s.id }));
}

export default async function SkillDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const skill = skills.find((s) => s.id === id);
  if (!skill) notFound();

  // The skill's details, written at build time into public/skills/ by scripts/build-skill-index.py.
  const detail = JSON.parse(readFileSync(join(DETAILS_DIR, `${skill.id}.json`), 'utf-8')) as { files: string[] };
  const files = detail.files.filter((f) => f !== 'SKILL.md').sort();
  const band = GRADE_ORDER.includes(skill.grade ?? '') ? skill.grade : null;

  return (
    <>
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/marketplace/">Marketplace</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/marketplace/group/${skill.group}/`}>{groupName(skill)}</Link>
        <span aria-hidden="true"> / </span>
        <span>{skill.id}</span>
        <Link className="back-advisor" href="/advisor/">&larr; Back to Skill Advisor</Link>
      </nav>

      <div className="detail-head">
        <div>
          <h1>{skill.goal}</h1>
          <div className="m-meta">
            <span className="m-id">{skill.id}</span>
            {band && <span className="pill">Grade {band}</span>}
            {skill.grade && skill.design && <span className="pill">Design grade</span>}
          </div>
        </div>
        <div className="m-stats">
          <span>{skill.steps} steps</span>
          <span>{skill.helperScripts} scripts</span>
          <span>{skill.files} bundled files</span>
        </div>
      </div>

      <div className="wrap skill-actions">
        <a className="download" href={`${BASE}/downloads/${skill.id}.zip`} download={`${skill.id}.zip`}>
          Get {skill.id}.zip
        </a>
        <p className="note">Unzip into <code>.github/skills/</code> in your project.</p>
        <nav className="jump" aria-label="On this page">
          <a href="#visual">Visualization</a>
          {files.length > 0 && <a href="#files">Files</a>}
        </nav>
      </div>

      {/* The existing visualization panel, which now also has a SKILL.md tab. */}
      <section id="visual" className="skill-section wrap">
        <ThemeFrame title={`${skill.goal} (${skill.id})`} src={`${BASE}/atlas.html?skill=${encodeURIComponent(skill.id)}&embed=1`} />
        <p className="add-to-list">
          <Link className="download" href={`/advisor/?add=${skill.id}#pick`}>Add to my skills</Link>
          <span className="note">Opens the Skill Advisor with this skill already chosen.</span>
        </p>
      </section>

      {files.length > 0 && (
        <section id="files" className="skill-section wrap">
          <h2>Other files in this skill</h2>
          <ul className="skill-files">
            {files.map((f) => (
              <li key={f}><code>{skill.id}/{f}</code></li>
            ))}
          </ul>
        </section>
      )}
      <SiteFooter />
    </>
  );
}
