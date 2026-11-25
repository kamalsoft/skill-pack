import Link from 'next/link';
import { notFound } from 'next/navigation';
import SiteFooter from '@/components/SiteFooter';
import GroupList from '@/components/GroupList';
import { GROUPS, skills, type Group } from '@/lib/skills';

export function generateStaticParams() {
  return GROUPS.map((g) => ({ group: g.id }));
}

export default async function GroupPage({ params }: { params: Promise<{ group: string }> }) {
  const { group } = await params;
  const info = GROUPS.find((g) => g.id === group);
  if (!info) notFound();
  const list = skills
    .filter((s) => s.group === (group as Group))
    .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999))
    .map((s) => ({ id: s.id, goal: s.goal, grade: s.grade, steps: s.steps }));

  return (
    <>
      <main className="page">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/marketplace/">Marketplace</Link>
          <span aria-hidden="true"> / </span>
          <span>{info.name}</span>
        </nav>
        <p className="eyebrow">{info.name}</p>
        <h1>{info.name}</h1>
        <GroupList skills={list} />
      </main>
      <SiteFooter />
    </>
  );
}
