import SiteFooter from '@/components/SiteFooter';
import Advisor, { type AdvisorSkill } from '@/components/Advisor';
import { skills } from '@/lib/skills';

const list: AdvisorSkill[] = skills.map((s) => ({ id: s.id, goal: s.goal, group: s.group, grade: s.grade }));

export default function SkillAdvisor() {
  return (
    <>
      <main className="page wide">
        <p className="eyebrow">Skill Advisor</p>
        <h1>Pick the skills your project needs</h1>
        <p className="lede">Choose an area, or browse single skills. Then get your skills as one zip and add them to your project.</p>

        <ol className="steps plain-steps">
          <li><b>Choose</b> the areas or skills you need.</li>
          <li><b>Get my skills</b> to receive one zip.</li>
          <li><b>Unzip</b> it at your project root. Each skill goes to <code>.github/skills/</code>.</li>
        </ol>
        <p className="note">Unzipping overwrites skill files with the same name, so copy any skill you have edited first.</p>

        <Advisor skills={list} />
      </main>
      <SiteFooter />
    </>
  );
}
