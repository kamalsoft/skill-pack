import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';

const GOALS: { question: string; ids: string[] }[] = [
  { question: 'Is this safe? Is this change correct?', ids: ['rlm-security-audit', 'rlm-threat-model', 'rlm-code-review'] },
  { question: 'Is this too big to read in one go?', ids: ['rlm-security-audit', 'rlm-performance-review', 'rlm-test-gap-analysis'] },
  { question: 'What did we decide before?', ids: ['memory-manager'] },
  { question: 'Is this about one technology we use?', ids: ['rlm-stack-auditor', 'rlm-trust-layer-validator', 'rlm-cicd-pipeline-review'] },
  { question: 'Do we meet a control or licence policy?', ids: ['rlm-compliance-control-check', 'rlm-license-attribution'] },
  { question: 'Is this front end secure, fast, accessible and easy to use?', ids: ['rlm-web-client-security', 'rlm-web-performance', 'rlm-accessibility-audit', 'rlm-browser-extension-review'] },
];

export default function Guide() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <p className="eyebrow">Guide</p>
        <h1>Which skill do I need?</h1>
        <p className="lede">Start from the question you want answered. Each skill below opens in the marketplace, with its steps, example output and grade.</p>

        <div className="guide-list">
          {GOALS.map((g) => (
            <section key={g.question} className="guide-row">
              <h2>{g.question}</h2>
              <ul>
                {g.ids.map((id) => (
                  <li key={id}>
                    <Link href={`/marketplace/${id}/`}>{id}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <p className="note">
          Keep the default selection unless you have a reason to change it. Each selected skill adds instructions to the agent&apos;s
          context, so remove the ones you never use. Skills that are off by default are not selected in the install picker.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
