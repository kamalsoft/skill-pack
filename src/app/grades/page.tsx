import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { groupCounts, groupOf, skills, tierCounts } from '@/lib/skills';

const CRITERIA = [
  { weight: '35%', name: 'Support strength', text: 'Drives a correct, complete, checkable result.' },
  { weight: '20%', name: 'Importance', text: 'How much the outcome matters.' },
  { weight: '20%', name: 'Severity', text: 'How bad what it catches is.' },
  { weight: '15%', name: 'Usage', text: 'How often a project needs it.' },
  { weight: '10%', name: 'Presence', text: 'How many projects have it.' },
];

const BANDS = [
  { letters: 'A+ · A · A-', tier: 'premium', range: 'Score 4.00 to 5.00', text: 'Essential, core or strong: high value with a strong method.' },
  { letters: 'B+ · B · B-', tier: 'pro', range: 'Score 3.10 to 3.99', text: 'Valuable for many projects, or vital for some.' },
  { letters: 'C+ · C · D', tier: 'essentials', range: 'Score below 3.10', text: 'Situational, narrow or early. Installs without a key.' },
];

/** Groups a letter grade into the three bands the chart shows. */
function band(grade: string | null): 'A' | 'B' | 'C' | null {
  if (!grade) return null;
  if (grade.startsWith('A')) return 'A';
  if (grade.startsWith('B')) return 'B';
  return 'C';
}

export default function Grades() {
  const groups = groupCounts();
  const tiers = tierCounts();
  const total = skills.length;

  return (
    <>
      <SiteHeader />
      <main className="page">
        <p className="eyebrow">Grades and tiers</p>
        <h1>How the skills are graded</h1>
        <p className="lede">
          Every skill is scored 1 to 5 on five criteria. The weighted sum gives a score out of 5, the score gives the grade, and the
          grade sets the tier. The tier never affects the grade.
        </p>
        <p className="note">
          These are design grades: no skill has yet been run against a model with measured results. The reference project is a team
          that builds and runs a commercial web application, with a front end, APIs, a database, third-party dependencies and CI.
        </p>

        <section className="block" aria-labelledby="criteria">
          <h2 id="criteria">Criteria and weights</h2>
          <table className="plain">
            <thead>
              <tr><th scope="col">Weight</th><th scope="col">Criterion</th><th scope="col">What it measures</th></tr>
            </thead>
            <tbody>
              {CRITERIA.map((c) => (
                <tr key={c.name}><td>{c.weight}</td><td>{c.name}</td><td>{c.text}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="formula">Score = 0.35 S + 0.20 I + 0.20 V + 0.15 U + 0.10 P</p>
        </section>

        <section className="block" aria-labelledby="tiers">
          <h2 id="tiers">Grade bands and tiers</h2>
          <div className="band-grid">
            {BANDS.map((b) => (
              <div key={b.letters} className={`band t-${b.tier}`}>
                <b>{b.letters}</b>
                <span className="band-tier">{b.tier}</span>
                <span className="band-range">{b.range}</span>
                <p>{b.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="block" aria-labelledby="landscape">
          <h2 id="landscape">Grade landscape</h2>
          <p className="section-note">How the {total} skills spread across the groups, by grade band.</p>
          <div className="bars">
            {groups.map((g) => {
              const inGroup = skills.filter((s) => s.grade && groupOf(s.family) === g.id);
              const counts = { A: 0, B: 0, C: 0 } as Record<'A' | 'B' | 'C', number>;
              for (const s of inGroup) {
                const b = band(s.grade);
                if (b) counts[b] += 1;
              }
              const n = inGroup.length || 1;
              return (
                <div key={g.id} className="bar-row">
                  <span className="bar-name">{g.name}</span>
                  <div className="bar" role="img" aria-label={`${g.name}: ${counts.A} A range, ${counts.B} B range, ${counts.C} C range`}>
                    <i className="seg a" style={{ width: `${(counts.A / n) * 100}%` }} />
                    <i className="seg b" style={{ width: `${(counts.B / n) * 100}%` }} />
                    <i className="seg c" style={{ width: `${(counts.C / n) * 100}%` }} />
                  </div>
                  <span className="bar-count">{g.count}</span>
                </div>
              );
            })}
          </div>
          <div className="legend">
            <span><i className="seg a" /> A range</span>
            <span><i className="seg b" /> B range</span>
            <span><i className="seg c" /> C and D</span>
          </div>
        </section>

        <section className="block" aria-labelledby="counts">
          <h2 id="counts">Tier counts</h2>
          <div className="strip">
            {tiers.map((t) => (
              <div key={t.tier}><b>{t.count}</b><span>{t.tier}</span></div>
            ))}
          </div>
          <p className="note">
            The skill list with each grade is in the <Link href="/marketplace/">marketplace</Link>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
