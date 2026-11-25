import Link from 'next/link';
import MarketplaceBrowser from '@/components/MarketplaceBrowser';
import SiteFooter from '@/components/SiteFooter';
import { groupCounts, skills } from '@/lib/skills';

export default function Marketplace() {
  const counts = groupCounts();

  return (
    <>

      <main className="market">
        <section className="market-hero">
          <p className="eyebrow">Marketplace · {skills.length} skills in the catalogue</p>
          <h1>Every skill has a starting point. Find yours.</h1>
          <p className="lede">Browse the skills by group and grade. Open a skill to see its steps, an example output and its folder.</p>
        </section>

        <nav className="subtabs" aria-label="Marketplace sections">
          <a href="#browse">Skills</a>
          <a href="#groups">Groups</a>
          <a href="#picks">Staff picks</a>
        </nav>

        <section id="groups" className="market-section" aria-labelledby="groups-title">
          <h2 id="groups-title">Groups</h2>
          <div className="group-tiles">
            {counts.map((g) => (
              <Link key={g.id} className="group-tile" href={`/marketplace/?group=${g.id}#browse`}>
                <b>{g.count}</b>
                <span>{g.name}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="market-section">
          <MarketplaceBrowser skills={skills} />
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
