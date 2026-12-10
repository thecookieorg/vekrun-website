# Product page and site-wide pass

Verdict: the Product page was an inventory of thirty demonstrations; it is now seven arguments.

Stack: Astro 7 and Tailwind 4, marketing site. Reviewed: every page, built and served locally, Chromium, 1680 and 375 wide.
Case: heavy on Product, light elsewhere, at the owner's request.

## What changed

- Product: seven chapters, one demonstration each, the other gains as plain rows; no prices, no chooser; every older anchor kept.
- One page width: demonstrations sat on an 88rem grid under headings on a 76rem grid, so they started further left on wide screens. Both are 76rem now.
- Integrations hero covers tools, hosts, monitoring, models and agents, not only agents.
- Hero sentences on Engine, Competitive Engineering, PR Guardian and Engineering Memory state the problem.
- The second small headline above each section heading is removed on those pages and Live Share.
- No pull request or issue numbers in any demonstration; no screenshots of the app.

## Detector

191 hits, 177 in demonstration components (glow shadows, status dots, pulses inside mock interfaces). One to fix later: the Integrations search input removes its focus outline (`src/pages/integrations.astro`).

## Not checked

Performance, a screen reader session, physical devices, browsers other than Chromium. A fresh-context screenshot review of all pages was started and had not reported when this was shipped. The five long landing pages (about 19,000 to 20,000px each) still explain mechanism in their section paragraphs and were not cut.
