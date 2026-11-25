// Copies the atlas page and its skill index into public/, so the static export serves them at /atlas.html, /skills-index.js and /install.gif.
import { copyFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'public'), { recursive: true });
copyFileSync(join(root, 'docs', 'skill-atlas.html'), join(root, 'public', 'atlas.html'));
copyFileSync(join(root, 'docs', 'skills-index.js'), join(root, 'public', 'skills-index.js'));
execFileSync('python3', [join(root, 'scripts', 'build-skill-index.py')], { stdio: 'inherit' });
execFileSync('python3', [join(root, 'scripts', 'build-downloads.py')], { stdio: 'inherit' });
copyFileSync(join(root, 'docs', 'install.gif'), join(root, 'public', 'install.gif'));
console.log('Copied the atlas, the skill index and the install GIF into public/');
