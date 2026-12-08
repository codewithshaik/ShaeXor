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
await Promise.all([
  ...pages.map(page => cp(join(root, page.name), join(output, page.name))),
  cp(join(root, 'assets'), join(output, 'assets'), { recursive: true }),
]);
console.log('Prepared ' + pages.length + ' pages and assets for Cloudflare.');
