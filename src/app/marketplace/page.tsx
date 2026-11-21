import Link from 'next/link';
import MarketplaceBrowser from '@/components/MarketplaceBrowser';
import { GROUPS, groupCounts, skills, staffPicks, type Skill } from '@/lib/skills';

function PickCard({ s }: { s: Skill }) {
  return (
    <Link href={`/marketplace/${s.id}/`} className="m-card pick">
      <span className="gchip" aria-label={`Grade ${s.grade ?? 'not graded'}`}>{s.grade ?? '—'}</span>
      <span className="m-title">{s.goal}</span>
      <span className="m-id">{s.id}</span>
    </Link>
  );
}

export default function Marketplace() {
  const counts = groupCounts();

  return (
    <>
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="mark" aria-hidden="true" />
          Skill Atlas
        </Link>
        <nav className="tabs" aria-label="Marketplace">
          <a href="#browse" aria-current="page">Skills</a>
          <a href="#groups">Groups</a>
          <a href="#picks">Staff picks</a>
        </nav>
      </header>

      <main className="market">
        <section className="market-hero">
          <p className="eyebrow">Marketplace · {skills.length} skills</p>
          <h1>Every skill has a starting point. Find yours.</h1>
          <p className="lede">Browse the installed skills by group, tier and grade. Open a skill to see its steps, an example output and its folder.</p>
        </section>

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

        <section id="picks" className="market-section" aria-labelledby="picks-title">
          <h2 id="picks-title">Staff picks</h2>
          <p className="section-note">The highest-graded skills in each group.</p>
          {GROUPS.map((g) => (
            <div key={g.id} className="pick-row">
              <h3>{g.name}</h3>
              <div className="pick-grid">
                {staffPicks(g.id).map((s) => (
                  <PickCard key={s.id} s={s} />
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="market-section">
          <MarketplaceBrowser skills={skills} />
        </section>
      </main>

      <footer className="market-foot">
        <p>Grades are design grades, not validated against a model.</p>
      </footer>
    </>
  );
}
