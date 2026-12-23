import { cp, mkdir, readdir, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = join(root, 'dist');
const pages = (await readdir(root, { withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name.endsWith('.html'));
if (!pages.some(page => page.name === 'index.html')) throw Error('No homepage found.');

await rm(output, { recursive: true, force: true });
await mkdir(output);
const files = [...pages.map(page => page.name), 'styles.css', 'app.js', 'images', 'fonts', 'video'];
await Promise.all(files.map(name => cp(join(root, name), join(output, name), { recursive: true })));
console.log('Prepared ' + pages.length + ' page(s) for Cloudflare.');
