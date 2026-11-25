import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import { skills } from '@/lib/skills';

type Question = { question: string; ids: string[] };

/** Each question points at skills that answer it. Every ID here exists on the site. */
const QUESTIONS: Question[] = [
  { question: 'Is this change safe and correct?', ids: ['rlm-code-review', 'rlm-security-audit', 'rlm-threat-model'] },
  { question: 'Is this code too big to read in one go?', ids: ['rlm-security-audit', 'rlm-performance-review', 'rlm-test-gap-analysis'] },
  { question: 'Will this change break anything?', ids: ['rlm-change-risk-review', 'rlm-api-contract-review', 'rlm-db-migration-safety'] },
  { question: 'Is a pipeline gate doing its job?', ids: ['rlm-pipeline-gate', 'rlm-gate-sast', 'rlm-release-gate'] },
  { question: 'Which known vulnerability should we fix first?', ids: ['rlm-cve-prioritisation', 'rlm-dependabot-triage', 'rlm-vulnerability-check'] },
  { question: 'Do we have the evidence an audit will ask for?', ids: ['rlm-audit-compliance', 'rlm-soc2-evidence', 'rlm-compliance-control-check'] },
  { question: 'Does an agent remember the right things, and only those?', ids: ['rlm-memory-design-review', 'rlm-memory-recall-review', 'rlm-memory-privacy-review'] },
  { question: 'Is the AI spend under control?', ids: ['rlm-token-cost-review', 'rlm-prompt-length-review', 'rlm-prompt-caching-review'] },
  { question: 'Is our data trustworthy?', ids: ['rlm-data-quality-review', 'rlm-schema-review', 'rlm-pipeline-idempotency-review'] },
  { question: 'Is this front end secure, fast and easy to use?', ids: ['rlm-web-client-security', 'rlm-web-performance', 'rlm-accessibility-audit'] },
  { question: 'Is this .NET service sound?', ids: ['rlm-entity-framework-review', 'rlm-aspnet-review', 'rlm-background-worker-review'] },
  { question: 'Is one language in this code base reviewed well?', ids: ['rlm-python-review', 'rlm-typescript-review', 'rlm-rust-review'] },
];

const byId = new Map(skills.map((s) => [s.id, s]));

export default function Guide() {
  return (
    <>
      <main className="page">
        <p className="eyebrow">Start here</p>
        <h1>Find the skill for your question</h1>
        <p className="lede">
          Pick the question you have. Open a skill to read its steps and grade. To collect several skills at once,
          use the <Link href="/advisor/">Skill Advisor</Link>.
        </p>

        <div className="guide-list">
          {QUESTIONS.map((q) => (
            <section key={q.question} className="guide-row">
              <h2>{q.question}</h2>
              <ul className="guide-picks">
                {q.ids.map((id) => {
                  const s = byId.get(id);
                  if (!s) return null;
                  return (
                    <li key={id}>
                      <Link href={`/marketplace/${id}/`}>
                        <span className="gr">{s.grade ?? '—'}</span>
                        <span className="goal">{s.goal}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
