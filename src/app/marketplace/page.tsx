import Link from 'next/link';
import MarketSearch, { type MarketSkill } from '@/components/MarketSearch';
import SiteFooter from '@/components/SiteFooter';
import { GROUPS, groupCounts, groupName, skills } from '@/lib/skills';

const all: MarketSkill[] = skills.map((s) => ({ id: s.id, goal: s.goal, grade: s.grade, group: s.group, groupLabel: groupName(s) }));

export default function Marketplace() {
  const counts = groupCounts();
  return (
    <>
      <main className="page">
        <p className="eyebrow">Marketplace · {skills.length} skills</p>
        <h1>Find a skill</h1>
        <p className="lede">Search every skill, or browse a group. To take skills into a project, collect them in the <Link href="/advisor/">Skill Advisor</Link>.</p>

        <MarketSearch skills={all} />

        <section className="block" aria-labelledby="browse">
          <h2 id="browse">Browse by group</h2>
          <div className="group-tiles">
            {GROUPS.filter((g) => counts.some((c) => c.id === g.id)).map((g) => (
              <Link key={g.id} className="group-tile" href={`/marketplace/group/${g.id}/`}>
                <b>{counts.find((c) => c.id === g.id)?.count ?? 0}</b>
                <span>{g.name}</span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
