import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import { groupCounts, skills } from '@/lib/skills';

export default function Home() {
  const total = skills.length;
  const groups = groupCounts();

  return (
    <>
      <main>
        <section className="hero">
          <p className="eyebrow">Agent Skills Hub · {total} skills</p>
          <h1>Every skill has a starting point. Find yours.</h1>
          <p className="lede">
            Pick a group to see its skills. Not sure where to start? <Link href="/guide/">Read the guide</Link>.
          </p>
        </section>

        <section className="browse" aria-labelledby="browse-title">
          <h2 id="browse-title">Browse by group</h2>
          <div className="cards">
            {groups.map((g) => (
              <Link key={g.id} className="card group" href={`/marketplace/?group=${g.id}#browse`}>
                <b>{g.count}</b>
                <h3>{g.name}</h3>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
