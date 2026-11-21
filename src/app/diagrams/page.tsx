import LayoutArt from '@/components/LayoutArt';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';

const LAYOUTS: { name: string; text: string }[] = [
  { name: 'row', text: 'The items sit in a line, one per entry.' },
  { name: 'stack', text: 'The items form a stack, one above the other.' },
  { name: 'chunks', text: 'Each frame is one chunk of the input. Items inside a frame are read together.' },
  { name: 'parallel', text: 'Each frame is one chunk. The lit frame is the chunk being read now.' },
  { name: 'funnel', text: 'The items are combined into one result, shown by the funnel.' },
  { name: 'gate', text: 'The upper lane passed the check. The lower lane failed it.' },
  { name: 'match', text: 'Each item on the left is compared with a target on the right. A green line is a match, a red line is a gap.' },
  { name: 'graph', text: 'Circles are components, lines are links between them. An orange loop is a cycle.' },
  { name: 'bins', text: 'Each column is a group. Every item sits in the group it belongs to.' },
  { name: 'timeline', text: 'Items are placed along a time line, earliest on the left.' },
  { name: 'store', text: 'The cylinder is the memory store. Items are written into it.' },
  { name: 'doc', text: 'The page is the report. Each item becomes a line in it.' },
  { name: 'shrink', text: 'Items shrink as filler is removed. Only the kept ones stay full size.' },
];

export default function Diagrams() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <p className="eyebrow">Diagrams</p>
        <h1>Thirteen ways a step is drawn</h1>
        <p className="lede">
          Every step of every skill uses one of these layouts. The blocks are the items. Read each drawing from left to right, and
          follow where each item moves from one step to the next.
        </p>

        <div className="layout-grid">
          {LAYOUTS.map((l) => (
            <figure key={l.name} className="layout-card">
              <LayoutArt name={l.name} />
              <figcaption>
                <b>{l.name}</b>
                <span>{l.text}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
