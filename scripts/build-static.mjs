import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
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
// Journal (/blog): approved posts whose publish time has passed, plus sitemap and robots entries.
// Scheduled posts appear on the first build after their time (see .github/workflows/blog-publish.yml).
// Set BLOG_PREVIEW_DRAFTS=1 on a non-production build to read drafts as noindex pages.
const { loadConfig } = await import('../blog-engine/lib/site.mjs');
const { build: buildBlog, mergeSitemap } = await import('../blog-engine/lib/build.mjs');
const { sitemapEntries } = await import('../blog-engine/lib/render.mjs');
const blogConfig = await loadConfig(join(root, 'blog.config.json'));
const draftsPreview = process.env.BLOG_PREVIEW_DRAFTS === '1';
const blog = await buildBlog(blogConfig, { draftsPreview });
if (!draftsPreview) {
  const home = `  <url><loc>${blogConfig.site.url}/</loc></url>`;
  await mergeSitemap(blogConfig, join(output, 'sitemap.xml'), [home, sitemapEntries(blogConfig, blog.live)].filter(Boolean).join('\n'));
  await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${blogConfig.site.url}/sitemap.xml\n`);
}
console.log('Prepared ' + pages.length + ' page(s) and ' + blog.live.length + ' journal post(s) for Cloudflare.');
