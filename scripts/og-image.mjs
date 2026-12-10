// Generates the Open Graph images (1200×630) in the site's charcoal and lime
// palette. Renders HTML in Chromium so Geist is set exactly as on the site.
// Run: node scripts/og-image.mjs [file ...]   (no names regenerates every image)
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';

const font = readFileSync('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2').toString('base64');
const mark = readFileSync('public/brand/vekrun-mark.svg', 'utf8');

const images = [
  { file: 'default', kicker: 'Verified Engineering', title: 'Code is not the outcome.', sub: 'Working systems are.' },
  { file: 'how-it-works', kicker: 'How Vekrun works', title: 'Verified Engineering, step by step.', foot: 'Describe · Plan · Build · Verify · Deliver · Remember' },
  { file: 'before-and-after', kicker: 'Before & After', title: 'Stop managing AI agents.', sub: 'Start directing engineering.' },
  { file: 'product', kicker: 'Product', title: 'AI should carry the whole lifecycle.', sub: 'Not only the implementation.' },
  { file: 'engineering-memory', kicker: 'Engineering Memory', title: 'Don’t solve the same problem twice.', sub: 'Engineering knowledge should compound.' },
  { file: 'core', kicker: 'Vekrun Core', title: 'Give it an outcome.', sub: 'Get engineering, not just code.' },
  { file: 'competitive-engineering', kicker: 'Competitive Engineering', title: 'One problem. Multiple solutions.', sub: 'Let the evidence decide.' },
  { file: 'live-share', kicker: 'Live Share', title: 'Don’t send screenshots.', sub: 'Send the app.' },
  { file: 'pr-guardian', kicker: 'PR Guardian', title: 'Review shouldn’t be the bottleneck.', sub: 'Keep pull requests moving.' },
  { file: 'teams', kicker: 'Vekrun Teams', title: 'Own the intelligence your team creates.', foot: '$49 a month for your whole organization, billed annually' },
  { file: 'pricing', kicker: 'Pricing', title: 'One price for your whole organization.', foot: 'Free for developers · Vekrun Teams $49 a month, billed annually · 90-day money back' },
  { file: 'integrations', kicker: 'Integrations', title: 'AI should fit the way you already work.' },
];

const page = (i) => `<!doctype html><html><head><style>
@font-face { font-family: Geist; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #1b1c23; color: #f0f0f3; font-family: Geist, sans-serif; padding: 80px; display: flex; flex-direction: column; position: relative; overflow: hidden; }
.brand { display: flex; align-items: center; gap: 18px; font-size: 36px; font-weight: 550; letter-spacing: -0.02em; position: relative; }
.brand svg { width: 60px; height: 60px; }
.k { margin-top: auto; font-size: 28px; color: #b9f58b; font-weight: 500; position: relative; }
h1 { margin-top: 18px; font-size: 76px; line-height: 1.06; font-weight: 550; letter-spacing: -0.035em; max-width: 1040px; text-wrap: balance; position: relative; }
h1 span { display: block; color: #8d8f9c; }
.long h1 { font-size: 62px; }
.f { margin-top: 28px; font-size: 24px; color: #a4a6b4; position: relative; }
.line { position: absolute; left: 0; right: 0; bottom: 0; height: 6px; background: #b9f58b; }
</style></head><body class="${(i.title + (i.sub ?? '')).length > 58 ? 'long' : ''}">
<div class="brand">${mark}Vekrun</div>
<p class="k">${i.kicker}</p><h1>${i.title}${i.sub ? `<span>${i.sub}</span>` : ''}</h1>${i.foot ? `<p class="f">${i.foot}</p>` : ''}<div class="line"></div>
</body></html>`;

mkdirSync('public/og', { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
const only = process.argv.slice(2);
for (const i of images.filter((x) => !only.length || only.includes(x.file))) {
  await p.setContent(page(i));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `public/og/${i.file}.png` });
  console.log('wrote', `public/og/${i.file}.png`);
}
await b.close();
