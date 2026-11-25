import SiteFooter from '@/components/SiteFooter';
import Advisor, { type AdvisorSkill } from '@/components/Advisor';
import { skills } from '@/lib/skills';

const list: AdvisorSkill[] = skills.map((s) => ({ id: s.id, goal: s.goal, group: s.group, grade: s.grade }));

export default function SkillAdvisor() {
  return (
    <>
      <main className="page wide">
        <p className="eyebrow">Skill Advisor</p>
        <h1>Find the right skills in a few clicks</h1>
        <p className="lede">Search for a task, or pick a category. Tick what you need, then get your skills as one zip.</p>
        <Advisor skills={list} />
        <p className="note">Unzip the zip at your project root. Each skill goes to <code>.github/skills/</code>. Unzipping overwrites skill files with the same name, so copy any skill you have edited first.</p>
      </main>
      <SiteFooter />
    </>
  );
}
