/** The site footer: the name and tagline, and a usage disclaimer. Shown on every page. */
export default function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="foot-brand">
        <b>Agent Skills Hub</b>
        <span>Every skill has a starting point. Find yours.</span>
        <span>Open source under the MIT licence.</span>
      </div>
      <p className="disclaimer">
        <b>Usage disclaimer.</b> Grades are design grades and have not been validated against a model. Outputs and examples
        are illustrative and are not real results. Review a skill&apos;s output before you rely on it.
      </p>
    </footer>
  );
}
