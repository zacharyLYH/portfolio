# portfolio

Personal portfolio built with React, Vite, and TypeScript.

## Development

```sh
npm install
npm run dev
```

Social links live in `src/content/social.ts`. The portfolio does not call the
GitHub API, so it needs no GitHub token or stats proxy.

## URLs

The active editor file is mirrored to the address bar with the History API, so
links are shareable and browser back/forward works. No router dependency.

```text
/                      README / welcome
/about                 about.md
/projects/burrow-ai    projects/burrow-ai.md
/skills                skills.json
/writings/hello-world  writings/hello-world.md
```

Deep links need the host to fall back to `index.html`. Vite dev/preview already
does. The build also emits `dist/404.html` for static hosts that use a custom
404 page. On other hosts, add an SPA rewrite to `index.html`.

The build also emits per-route HTML shells (`dist/about/index.html`,
`dist/writings/<slug>/index.html`, etc.) with route-specific title, description,
canonical, and Open Graph metadata. Those power share cards without adding JS.
Hosts should serve directory indexes for clean URLs.

The build generates `dist/sitemap.xml` from the same filesystem paths, so new
portfolio files and writings are picked up automatically.

## Writings

Add blog posts as Markdown files anywhere under `writings/`. At build time the
folder structure is copied to `dist/writings/`, and `dist/writings.index.json`
lists the posts. The Explorer writings folder fetches that index when expanded,
and each post on demand with `no-store`; nothing from `writings/` is part of the
initial bundle.

Search also covers writings. The search panel fetches the index and then
reads every writing with `no-store` only after you type a query. No separate
search index file.

The welcome screen shows the latest writings. It fetches
`dist/writings.index.json` after first paint, so the initial app bundle is
unchanged.

```text
writings/
├── hello-world.md
└── 2026/
    └── another-post.md
```
