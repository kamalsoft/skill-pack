import LayoutArt from '@/components/LayoutArt';
import Link from 'next/link';
import SiteFooter from '@/components/SiteFooter';

/** Each layout, what it shows, and one skill on this site that draws its steps that way. */
const LAYOUTS: { name: string; text: string; examples: string[] }[] = [
  { name: 'row', text: "The items sit in a line, one per entry.", examples: ["rlm-web-client-security", "rlm-web-forms-autofill", "rlm-devops-dr-test"] },
  { name: 'stack', text: "The items form a stack, one above the other.", examples: ["rlm-devops-on-call-handover"] },
  { name: 'chunks', text: "Each frame is one chunk of the input. Items inside a frame are read together.", examples: ["rlm-web-client-security", "rlm-web-forms-autofill", "rlm-devops-dr-test"] },
  { name: 'parallel', text: "Each frame is one chunk. The lit frame is the chunk being read now.", examples: ["rlm-web-client-security", "rlm-web-forms-autofill", "rlm-devops-dr-test"] },
  { name: 'funnel', text: "The items are combined into one result, shown by the funnel.", examples: ["rlm-devops-weekly-delivery-report"] },
  { name: 'gate', text: "The upper lane passed the check. The lower lane failed it.", examples: ["rlm-web-client-security", "rlm-web-forms-autofill", "rlm-devops-dr-test"] },
  { name: 'match', text: "Each item on the left is compared with a target on the right. A solid blue line is a match, a dashed navy line is a gap.", examples: ["rlm-devops-access-review", "rlm-devops-new-service-checklist", "rlm-web-css-layout"] },
  { name: 'graph', text: "Circles are components, lines are links between them. A light blue loop is a cycle.", examples: ["rlm-devops-rollback-runbook"] },
  { name: 'bins', text: "Each column is a group. Every item sits in the group it belongs to.", examples: ["rlm-web-forms-autofill", "rlm-devops-vulnerability-triage", "rlm-web-performance"] },
  { name: 'timeline', text: "Items are placed along a time line, earliest on the left.", examples: ["rlm-devops-deploy-log"] },
  { name: 'store', text: "The cylinder is the memory store. Items are written into it.", examples: ["rlm-devops-dr-test"] },
  { name: 'doc', text: "The page is the report. Each item becomes a line in it.", examples: ["rlm-web-client-security", "rlm-web-forms-autofill", "rlm-devops-dr-test"] },
  { name: 'shrink', text: "Items shrink as filler is removed. Only the kept ones stay full size.", examples: [] },
];

export default function Diagrams() {
  return (
    <>
      <main className="page">
        <p className="eyebrow">How skills work</p>
        <h1>Thirteen ways to read a skill</h1>
        <p className="lede">
          Each step of a skill is drawn with one of these layouts. The blocks are the items. Read each drawing from left to right,
          and follow where each item moves from one step to the next.
        </p>

        <div className="layout-grid">
          {LAYOUTS.map((l) => (
            <figure key={l.name} className="layout-card">
              <LayoutArt name={l.name} />
              <figcaption>
                <b>{l.name}</b>
                <span>{l.text}</span>
                {l.examples.length > 0 ? (
                  <div className="see-list">
                    <span className="see-label">Recommended examples</span>
                    <ul>
                      {l.examples.map((id) => (
                        <li key={id}><Link className="see-in" href={`/marketplace/${id}/`}>{id}</Link></li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <span className="see-in none">No skill on this site draws its steps this way yet.</span>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
