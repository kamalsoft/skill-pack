import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import CopyButton from '@/components/CopyButton';
import SiteFooter from '@/components/SiteFooter';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const REPO = 'https://github.com/kamalsoft/skill-pack';

/** The newest skill-pack-X.Y.Z.vsix in the binary folder, read at build time. */
function latestVsix(): string {
  const files = readdirSync(join(process.cwd(), 'binary'));
  const found = files
    .map((f) => /^skill-pack-(\d+)\.(\d+)\.(\d+)\.vsix$/.exec(f))
    .filter((m): m is RegExpExecArray => m !== null)
    .map((m) => ({ name: m[0], v: [Number(m[1]), Number(m[2]), Number(m[3])] }))
    .sort((a, b) => a.v[0] - b.v[0] || a.v[1] - b.v[1] || a.v[2] - b.v[2]);
  return found[found.length - 1].name;
}
const VSIX = latestVsix();
const VSIX_URL = `${REPO}/raw/main/binary/${VSIX}`;
const INSTALL_CMD = `code --install-extension ${VSIX}`;
const UPDATE_CMD = `code --install-extension ${VSIX} --force`;

const LIST_CMD = 'code --list-extensions --show-versions | grep kamalsoft';
const UNINSTALL_CMD = 'code --uninstall-extension kamalsoft.skill-pack';

const AGENT_FOLDERS = [
  ['GitHub Copilot (default)', '.github/skills/'],
  ['Claude Code', '.claude/skills/'],
  ['OpenAI Codex', '.agents/skills/'],
  ['Cursor', '.cursor/skills/'],
  ['Gemini CLI', '.gemini/skills/'],
  ['Windsurf', '.windsurf/skills/'],
];

const COMMANDS = [
  ['RLM: Install Agent Skills', 'Installs or updates the skills in the open project. Asks how helpers run, which agents, and which skills.'],
  ['RLM: Enter Licence Key', 'Checks a key offline and stores it in VS Code’s secret storage on this machine. Unlocks pro or premium skills in every project.'],
  ['RLM: Remove Licence Key', 'Deletes the stored key. Essentials skills keep working.'],
];

export default function Install() {
  return (
    <>
      <main className="page">
        <p className="eyebrow">Install</p>
        <h1>How to install</h1>
        <p className="lede">Two steps. Install the extension once, then install the skills into each project that uses them.</p>

        <section className="block" aria-labelledby="step1">
          <h2 id="step1">Step 1: install the extension</h2>
          <p>The extension is not on the VS Code Marketplace yet. Download the latest package, then install it.</p>
          <p>
            <a className="download" href={VSIX_URL} download>
              Download {VSIX}
            </a>
          </p>
          <div className="cmd"><code>{INSTALL_CMD}</code><CopyButton value={INSTALL_CMD} /></div>
          <p>In VS Code, open the Extensions view (⇧⌘X), choose Install from VSIX… from the … menu, select the file, and reload if asked.</p>
          <figure className="demo">
            <img src={`${BASE}/install.gif`} alt="Installing the .vsix from the Extensions view, then running RLM: Install Agent Skills with the defaults. The install reports 23 files written." width={960} height={600} loading="lazy" />
            <figcaption>Install from VSIX, then run RLM: Install Agent Skills and keep the defaults.</figcaption>
          </figure>
        </section>

        <section className="block" aria-labelledby="step2">
          <h2 id="step2">Step 2: install the skills into a project</h2>
          <ol>
            <li>Open the project as a folder (File &gt; Open Folder), not a single file.</li>
            <li>Run <b>RLM: Install Agent Skills</b> from the Command Palette (⇧⌘P on macOS, Ctrl+Shift+P on Windows).</li>
            <li>Answer the three questions below, then wait for the message <b>RLM: wrote N file(s)</b>.</li>
          </ol>
          <table className="plain">
            <thead>
              <tr><th scope="col">Question</th><th scope="col">Default</th><th scope="col">What to choose</th></tr>
            </thead>
            <tbody>
              <tr>
                <td>How should the helper scripts run?</td>
                <td>1. Python</td>
                <td>1 if Python 3 is available. 2 if only Node.js is available. 4 if programs may not run. Option 3 does not work in the standard package (see below).</td>
              </tr>
              <tr><td>Where should the skills go?</td><td>GitHub Copilot</td><td>Every agent you use. You can pick more than one.</td></tr>
              <tr>
                <td>Which skills should be selected?</td>
                <td>Fourteen selected</td>
                <td>Keep the defaults, or tick the off ones you need (the three compliance skills, release-notes, stack-auditor, trust-layer-validator, incident-postmortem).</td>
              </tr>
            </tbody>
          </table>
          <p className="note">
            <b>About option 3, Portable Python.</b> The portable interpreter adds about 22 MB, so the standard package leaves it out. Choosing option 3 stops the install
            with the message &ldquo;the portable Python runtime is not bundled in this build&rdquo;. Choose option 1, 2 or 4 instead.
          </p>
        </section>

        <section className="block" aria-labelledby="folders">
          <h2 id="folders">Where each agent reads its skills</h2>
          <table className="plain">
            <thead>
              <tr><th scope="col">Agent</th><th scope="col">Skills folder in your project</th></tr>
            </thead>
            <tbody>
              {AGENT_FOLDERS.map(([agent, folder]) => (
                <tr key={agent}><td>{agent}</td><td><code>{folder}</code></td></tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="block" aria-labelledby="check">
          <h2 id="check">Step 3: check the install</h2>
          <ul>
            <li><b>GitHub Copilot:</b> open Copilot Chat and type <code>/skills</code>. The rlm-* skills should be listed.</li>
            <li><b>Claude Code:</b> the skills are in <code>.claude/skills/</code>. Name a skill in your request.</li>
          </ul>
          <p>Then ask your agent in plain words, naming the skill:</p>
          <div className="cmd"><code>Use the rlm-security-audit skill on src/. Report findings with file and line.</code></div>
        </section>

        <section className="block" aria-labelledby="update">
          <h2 id="update">Update the extension</h2>
          <p>Download the newer .vsix from the binary folder of the repository and install it over the old one.</p>
          <div className="cmd"><code>{UPDATE_CMD}</code><CopyButton value={UPDATE_CMD} /></div>
          <p>Then run <b>RLM: Install Agent Skills</b> again in each project, to refresh its skills. Files you have edited are left alone.</p>
        </section>

        <section className="block" aria-labelledby="uninstall">
          <h2 id="uninstall">Uninstall the extension</h2>
          <p>If you entered a licence key, run <b>RLM: Remove Licence Key</b> first, so the key does not stay in VS Code&apos;s secret storage.</p>
          <div className="cmd"><code>{UNINSTALL_CMD}</code><CopyButton value={UNINSTALL_CMD} /></div>
          <p>Quit VS Code completely and start it again. A window reload is not enough: VS Code removes uninstalled extensions only on a full restart.</p>
          <p>To check that nothing is left, this command should print nothing:</p>
          <div className="cmd"><code>{LIST_CMD}</code><CopyButton value={LIST_CMD} /></div>
          <p>
            Uninstalling the extension does not touch your projects. To remove the skills, delete the skill folders it wrote (for example <code>.github/skills/rlm-security-audit/</code>)
            and the memory store <code>.agent-memory/</code>.
          </p>
        </section>

        <section className="block" aria-labelledby="commands">
          <h2 id="commands">Commands</h2>
          <p>In VS Code, from the Command Palette (⇧⌘P on macOS, Ctrl+Shift+P on Windows):</p>
          <table className="plain">
            <thead>
              <tr><th scope="col">Command</th><th scope="col">What it does</th></tr>
            </thead>
            <tbody>
              {COMMANDS.map(([cmd, what]) => (
                <tr key={cmd}><td><code>{cmd}</code></td><td>{what}</td></tr>
              ))}
            </tbody>
          </table>
          <p className="note">
            Older copies. Earlier builds were published as <code>kamalsoft.rlm-agent-skills</code> and <code>kamalsoft.vscode-rlm-agent</code>. If either is still installed,
            uninstall it the same way, then restart VS Code.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
