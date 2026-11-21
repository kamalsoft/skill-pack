import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';

export default function About() {
  return (
    <>
      <SiteHeader />
      <main className="page">
        <p className="eyebrow">About</p>
        <h1>About the author</h1>
        <p className="lede">Skill Atlas is part of RLM Agent Skills, built and maintained by Kamalesh (kamalsoft). Licence: MIT. Copyright (c) 2026 kamalsoft.</p>

        <section className="block">
          <ul className="link-list">
            <li><a href="https://github.com/kamalsoft" rel="noopener noreferrer" target="_blank">GitHub profile: Kamalesh&apos;s other projects</a></li>
            <li><a href="https://github.com/kamalsoft/skill-pack" rel="noopener noreferrer" target="_blank">Package repository: README, licence and the .vsix file</a></li>
            <li><a href="https://cloudcompass-five.vercel.app/" rel="noopener noreferrer" target="_blank">CloudCompass demo: a live demo of another project by Kamalesh</a></li>
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
