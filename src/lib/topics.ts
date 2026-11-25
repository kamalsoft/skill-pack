import type { Group } from '@/lib/skills';

/** A wizard category. A skill can sit in more than one topic. */
export type Topic = { id: string; label: string; hint: string; accent: string; test: (s: { id: string; group: Group }) => boolean };

const MEMORY = /memory/;
const TOKENS = /token|prompt|output-length/;
const DATA = /data|schema|etl|pipeline-idempotency|migration-data|lineage|dataset|analytics|retention-check/;

export const TOPICS: Topic[] = [
  { id: 'memory', label: 'Memory', hint: 'What an agent remembers, recalls and forgets', accent: '#7c3aed', test: (s) => MEMORY.test(s.id) },
  { id: 'tokens', label: 'Tokens and cost', hint: 'Context size, prompt length, caching and spend', accent: '#0284c7', test: (s) => TOKENS.test(s.id) },
  { id: 'data', label: 'Data', hint: 'Quality, schemas, pipelines and data movement', accent: '#4f46e5', test: (s) => DATA.test(s.id) },
  { id: 'code', label: 'Code and design', hint: 'Naming, errors, concurrency and API design', accent: '#1d4ed8', test: (s) => s.group === 'engineering' && !MEMORY.test(s.id) && !TOKENS.test(s.id) && !DATA.test(s.id) },
  { id: 'review', label: 'Code review', hint: 'Changes, tests and requirements before they merge', accent: '#2563eb', test: (s) => s.group === 'review' },
  { id: 'security', label: 'Security', hint: 'Sign-in, input, sessions, secrets and memory privacy', accent: '#1e3a8a', test: (s) => s.group === 'security' || MEMORY.test(s.id) && /privacy|write-policy/.test(s.id) },
  { id: 'gates', label: 'Pipeline gates', hint: 'Rules a change must pass before it ships', accent: '#3730a3', test: (s) => s.group === 'gates' },
  { id: 'vulnerability', label: 'Vulnerabilities', hint: 'Find, rank and fix known problems', accent: '#be123c', test: (s) => s.group === 'vulnerability' },
  { id: 'compliance', label: 'Compliance and audit', hint: 'Evidence, controls and personal data', accent: '#b45309', test: (s) => s.group === 'compliance' },
  { id: 'devops', label: 'DevOps', hint: 'Pipelines, deployments, infrastructure and operations', accent: '#0369a1', test: (s) => s.group === 'ops' },
  { id: 'web', label: 'Web platform', hint: 'Headers, caching, forms, speed and browsers', accent: '#1e40af', test: (s) => s.group === 'web' },
  { id: 'dotnet', label: 'C# and .NET', hint: 'ASP.NET, Entity Framework and .NET services', accent: '#6d28d9', test: (s) => s.group === 'dotnet' },
  { id: 'languages', label: 'Languages', hint: 'Review code in a specific language', accent: '#0c4a6e', test: (s) => s.group === 'languages' },
];
