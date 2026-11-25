import SiteFooter from '@/components/SiteFooter';

const QUESTIONS: { q: string; a: string }[] = [
  {
    q: 'What is Agent Skills Hub?',
    a: 'An open-source collection of skills for software engineers who work with coding agents. Each skill is a folder with a SKILL.md file that tells the agent what to check, in what order, and what to report.',
  },
  {
    q: 'Do I need an API key or a licence key?',
    a: 'No. The skills make no model calls and need no key. The agent you use sends the code it reads to its own model provider, under your own subscription.',
  },
  {
    q: 'How do I get the skills?',
    a: 'Open the Skill Advisor, choose the areas or skills you need, and select Get my skills. You receive one zip. A single skill can also be fetched from its own page, as a zip named after the skill.',
  },
  {
    q: 'Where do the skills go in my project?',
    a: 'Unzip at the project root, so each skill lands in .github/skills/<skill>/. GitHub Copilot reads them from there. Other agents read their own folder, for example .claude/skills for Claude Code.',
  },
  {
    q: 'Does unzipping change my code?',
    a: 'It only writes skill folders. It overwrites any file with the same name, so keep a copy of a skill you have edited before you unzip a newer version over it.',
  },
  {
    q: 'How do I update a skill?',
    a: 'Get the newer zip and unzip it over the old one. Your edits to the replaced files are lost, so apply them again afterwards.',
  },
  {
    q: 'Do the skills run code?',
    a: 'Some skills include helper scripts, such as a Python file that splits a large folder into chunks. The agent runs them on your machine when a skill asks for them. Read a script before you let an agent run it.',
  },
  {
    q: 'How are the grades decided?',
    a: 'Each skill is scored 1 to 5 on five criteria, and the weighted score sets its grade. The grades are design grades, not measured results. The Grades page shows the criteria and the worked example.',
  },
  {
    q: 'Does the site collect my data?',
    a: 'The site serves static files. It never receives your code, and your skill selections are not sent anywhere. The hosting service keeps its usual request logs.',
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
