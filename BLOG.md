# Journal (/blog)

The journal is rendered by `blog-engine/` (shared with Auto Clipper and Style My Video) from
Markdown in `content/blog/`, using `blog.config.json`. `scripts/build-static.mjs` writes it to
`dist/blog/` and adds live posts to `dist/sitemap.xml` and `dist/robots.txt`.

A post is published only when it is approved (`reviewedBy`), scheduled, and its `date` has passed.
Drafts never reach the public site. See `blog-engine/README.md` for the full command list:
research, draft, cover, review, approve, schedule.

- Scheduled posts go live on the next build after their time. `.github/workflows/blog-publish.yml`
  rebuilds and deploys daily when a post is due, once `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` are added as repository secrets.
- `BLOG_PREVIEW_DRAFTS=1 node scripts/build-static.mjs` renders drafts as noindex pages for review on a
  non-production deployment.
- Search Console: verify `shaexor.store` as a domain property and submit `https://shaexor.store/sitemap.xml`.
- IndexNow: `node blog-engine/cli.mjs indexnow-key --out .` writes a key file at the site root (add it
  to the files copied by `scripts/build-static.mjs`) and prints the key for `indexing.indexNowKey`.
