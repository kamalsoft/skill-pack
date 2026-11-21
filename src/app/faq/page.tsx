import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';

const QUESTIONS: { q: string; a: string }[] = [
  {
    q: 'Does it need an API key?',
    a: 'No model API key. The extension makes no model calls. The agent you use sends the code it reads to its own model provider, under your subscription. Essentials skills install without a key. Pro and premium skills need a licence key.',
  },
  {
    q: 'Does it change my code?',
    a: 'It writes skill files into the agent folders in your project. It never deletes anything, and files you have edited are left alone.',
  },
  {
    q: 'Where is memory stored?',
    a: 'In .agent-memory/graph.json in the project. Add .agent-memory/ to .gitignore if the project uses git.',
  },
  {
    q: 'Why is Portable Python listed but not working?',
    a: 'It is listed in the install picker, but the standard package does not include the interpreter, because it adds about 22 MB. Choose Python 3, Node.js, or instructions only.',
  },
  {
    q: 'Is it on the Marketplace?',
    a: 'Not yet. Install it from the .vsix file.',
  },
];

const CAUTIONS = [
  'The skills are a technical aid. They are not legal, security, privacy, compliance or audit advice.',
  'Agents can miss real problems and report problems that do not exist. Check every finding against the source.',
  'Compliance skills report whether evidence is present. They do not certify compliance.',
  'The agent sends the code it reads to its model provider. Do not use the skills on material you may not send there.',
  'The software is provided as is, without warranty, under the MIT licence.',
];

export default function Faq() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <p className="eyebrow">FAQ</p>
        <h1>Questions</h1>

        <section className="block" aria-labelledby="qs">
          <h2 id="qs" className="sr-only">Questions and answers</h2>
          <dl className="qa">
            {QUESTIONS.map((item) => (
              <div key={item.q} className="qa-item">
                <dt>{item.q}</dt>
                <dd>{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="block" aria-labelledby="output">
          <h2 id="output">Before you rely on the output</h2>
          <ul className="cautions">
            {CAUTIONS.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
