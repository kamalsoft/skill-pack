import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteFooter from '@/components/SiteFooter';
import { GRADE_ORDER, groupName, groupOf, skills } from '@/lib/skills';

export function generateStaticParams() {
  return skills.map((s) => ({ id: s.id }));
}

export default async function SkillDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const skill = skills.find((s) => s.id === id);
  if (!skill) notFound();

  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  const group = groupOf(skill.family);
  const band = GRADE_ORDER.includes(skill.grade ?? '') ? skill.grade : null;

  return (
    <>
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="mark" aria-hidden="true" />
          Skill Atlas
        </Link>
        <Link className="back" href="/marketplace/">Back to marketplace</Link>
      </header>

      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/marketplace/">Marketplace</Link>
        <span aria-hidden="true"> / </span>
        <Link href={`/marketplace/?group=${group}#browse`}>{groupName(skill.family)}</Link>
        <span aria-hidden="true"> / </span>
        <span>{skill.id}</span>
      </nav>

      <div className="detail-head">
        <div>
          <h1>{skill.goal}</h1>
          <div className="m-meta">
            <span className="m-id">{skill.id}</span>
            <span className={`tier t-${skill.tier}`}>{skill.tier}</span>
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

      {/* The atlas's detail view for this skill: walkthrough, output, example prompt, use it and grade. */}
      <iframe
        className="embed-frame"
        title={`${skill.goal} (${skill.id})`}
        src={`${base}/atlas.html?skill=${encodeURIComponent(skill.id)}&embed=1`}
      />
      <SiteFooter />
    </>
  );
}
