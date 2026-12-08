import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = (await readdir(root)).filter(file => file.endsWith('.html'));
if (files.length < 4) throw Error('Expected independently navigable pages.');
for (const file of files) {
  const path = resolve(root, file);
  const html = await readFile(path, 'utf8');
  if ((html.match(/<h1\b/g) || []).length !== 1) throw Error(`${file} needs one page heading`);
  if ((html.match(/aria-current="page"/g) || []).length !== 1) throw Error(`${file} needs one current nav item`);
  if (!html.includes('name="description"') || !html.includes('lang="en"')) throw Error(`${file} needs page metadata`);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  if (new Set(ids).size !== ids.length) throw Error(`${file} has duplicate IDs`);
  for (const [, reference] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|data:)/.test(reference)) continue;
    const [target, anchor] = reference.split('#');
    const resolved = target ? resolve(dirname(path), target) : path;
    const label = `${file} → ${relative(root, resolved)}`;
    if (!(await stat(resolved).catch(() => null))?.isFile()) throw Error(`Missing file: ${label}`);
    if (anchor && !(await readFile(resolved, 'utf8')).includes(`id="${anchor}"`)) throw Error(`Missing anchor: ${label}#${anchor}`);
  }
}
console.log(`Checked ${files.length} pages, local assets, and anchors.`);
