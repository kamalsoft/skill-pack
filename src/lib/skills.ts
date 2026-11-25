import summary from '@/data/skills.json';

export type Group =
  | 'engineering'
  | 'review'
  | 'security'
  | 'gates'
  | 'vulnerability'
  | 'compliance'
  | 'ops'
  | 'web'
  | 'languages'
  | 'dotnet';

/** One skill from .github/skills, as written by scripts/build-skill-index.py. */
export type Skill = {
  id: string;
  goal: string;
  family: string;
  group: Group;
  grade: string | null;
  design: boolean;
  score: string | null;
  rank: number | null;
  steps: number;
  helperScripts: number;
  notChecked: boolean;
  walkthrough: boolean;
  files: number;
};

/** Grade bands from best to worst, in the order the rubric lists them. */
export const GRADE_ORDER = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D'];

/** The software groups the site lists, in display order. */
export const GROUPS: { id: Group; name: string }[] = [
  { id: 'engineering', name: 'Software engineering' },
  { id: 'review', name: 'Code review and requirements' },
  { id: 'security', name: 'Security' },
  { id: 'gates', name: 'Security gates' },
  { id: 'vulnerability', name: 'Vulnerability management' },
  { id: 'compliance', name: 'Compliance and audit' },
  { id: 'ops', name: 'DevOps and IT operations' },
  { id: 'web', name: 'Web platform' },
  { id: 'dotnet', name: 'C# and .NET' },
  { id: 'languages', name: 'Languages' },
];

export const skills: Skill[] = summary as Skill[];

export function groupName(skill: Pick<Skill, 'group'>): string {
  return GROUPS.find((g) => g.id === skill.group)?.name ?? 'Other';
}

export function groupOf(skill: Pick<Skill, 'group'>): Group {
  return skill.group;
}

/** The top skills of a group, by the registry rank. */
export function staffPicks(group: Group, count = 3): Skill[] {
  return skills
    .filter((s) => s.group === group && s.grade)
    .sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999))
    .slice(0, count);
}

export type GroupCount = { id: Group; name: string; count: number };

/** Skill counts per group, in the order of GROUPS. */
export function groupCounts(): GroupCount[] {
  return GROUPS.map((g) => ({ id: g.id, name: g.name, count: skills.filter((s) => s.group === g.id).length })).filter((r) => r.count > 0);
}

export function designGradeCount(): number {
  return skills.filter((s) => s.grade && s.design).length;
}
