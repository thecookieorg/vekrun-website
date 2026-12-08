# Vekrun website

The marketing site for [Vekrun](https://vekrunapp.com): a static Astro site
deployed to GitHub Pages.

Vekrun helps developers turn one request into a working change they can
inspect before merging. The marketing site shows that review with a real
product example. Detailed workflows are available through the Product guides.

## Stack

- [Astro](https://astro.build) 7 with strict TypeScript, static output only
- [Tailwind CSS](https://tailwindcss.com) 4 through `@tailwindcss/vite`
- Inter Variable and Geist Mono, self-hosted through Fontsource
- The phone menu, theme selector and interactive guide examples use small scripts.

## Develop

Prerequisites: Node 22 or newer and pnpm 12.

```bash
pnpm install
pnpm dev          # http://localhost:4321
pnpm build        # static output in dist/
pnpm preview      # serve dist/
```

## Verify

```bash
pnpm check        # astro check: TypeScript and template errors
pnpm test         # vitest: pricing, navigation, redirects, integrations
pnpm build        # must succeed with zero errors
pnpm test:links   # every internal link and anchor in dist/ resolves
pnpm test:e2e     # playwright + axe: pages, nav, pricing, demos, a11y, SEO (desktop + phone)
```

`pnpm verify` runs the first four in order. The first Playwright run needs
`pnpm exec playwright install chromium`.

## Where things live

| Path | What |
|---|---|
| `src/data/site.ts` | Positioning, navigation, packages, pricing and release facts. One source of truth. |
| `src/data/integrations.ts` | Integration groups and the platforms strip. |
| `src/pages/` | One file per page. Retired routes are redirects in `astro.config.mjs`. |
| `src/components/` | Shared navigation, plan cards, diagrams, screenshot frames and guide examples. |
| `src/styles/global.css` | Design tokens (taken from the desktop app) and shared primitives. |
| `public/shots/` | Real screenshots of the Vekrun desktop app. |
| `scripts/brand-mark.mjs`, `scripts/og-image.mjs` | Regenerate the logo assets and Open Graph images. |
| `docs/` | Deployment, DNS and content-editing guides for this repository. |

## Rules

- Give developers one clear action to request early access and a working example
  they can inspect first. Put detailed feature explanations in /product/#guides.
- Keep availability and pricing in `site.ts`. Individual access is free.
  Tiny, Big and Massive show proposed flat monthly organization pricing in USD.
  Optional Vekrun Cloud usage for remote execution and app hosting is a
  separate planned service. Show the invitation or interest path that exists.
- Use real app captures for product evidence. Label samples and proposed offers.
  Distinguish independent verification from a passing test and show unchecked
  work. Use individual results only with their actual test conditions.
- Use the existing charcoal and lime theme tokens in both color schemes.
  Keep the main content legible at phone widths and with reduced motion.

The public documentation and roadmap were retired on 2026-11-01; their sources
are kept under the git tag `archive/docs-and-roadmap-2026-11-01`.

See [docs/CONTENT.md](docs/CONTENT.md) for editing content and
[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) for hosting, DNS and rollback.
