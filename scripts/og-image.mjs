// Generates the Open Graph images (1200×630) in the site's charcoal and lime
// palette. Renders HTML in Chromium so Inter is set exactly as on the site.
// Run: node scripts/og-image.mjs
import { chromium } from '@playwright/test';
import { readFileSync, mkdirSync } from 'node:fs';

const font = readFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2').toString('base64');
const mark = readFileSync('public/brand/vekrun-mark.svg', 'utf8');

const images = [
  { file: 'default', kicker: 'From idea to verified software', title: 'Your AI engineering team. On your machine.' },
  { file: 'how-it-works', kicker: 'How Vekrun works', title: 'From idea to verified software, in six steps.' },
  { file: 'teams', kicker: 'Vekrun Teams', title: 'Your engineering organization, working as one.', foot: 'Connected AI Factories, shared Proof Packs, safeguards and SSO' },
  { file: 'pricing', kicker: 'Pricing', title: 'Free for you. Teams for your whole organization.', foot: 'Free for every developer. Teams: $49 per developer per month' },
  { file: 'before-and-after', kicker: 'Before & After', title: 'Stop managing AI agents. Start directing engineering.' },
  { file: 'product', kicker: 'The Vekrun engineering platform', title: 'The entire engineering lifecycle. One intelligent workspace.' },
  { file: 'engineering-memory', kicker: 'Vekrun Engineering Memory', title: 'Your software evolves. So does its intelligence.', foot: 'Architecture graph · Semantic search · Verified knowledge', art: '<svg class="art" viewBox="0 0 1200 630"><line x1="870" y1="95" x2="965" y2="180" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-dasharray="6 7"/><line x1="1060" y1="95" x2="965" y2="180" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-dasharray="6 7"/><line x1="965" y1="180" x2="870" y2="268" stroke="#b9f58b" stroke-width="2.5" stroke-dasharray="6 7"/><line x1="965" y1="180" x2="1060" y2="268" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-dasharray="6 7"/><line x1="870" y1="268" x2="965" y2="356" stroke="#b9f58b" stroke-width="2.5" stroke-dasharray="6 7"/><line x1="1060" y1="268" x2="965" y2="356" stroke="rgba(255,255,255,0.28)" stroke-width="2.5" stroke-dasharray="6 7"/><rect x="802" y="73" width="136" height="44" rx="11" fill="#24262f" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><text x="870" y="102" text-anchor="middle" font-size="19" font-weight="600" fill="#d8dae2">Web app</text><rect x="992" y="73" width="136" height="44" rx="11" fill="#24262f" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><text x="1060" y="102" text-anchor="middle" font-size="19" font-weight="600" fill="#d8dae2">Mobile</text><rect x="897" y="158" width="136" height="44" rx="11" fill="#24262f" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><text x="965" y="187" text-anchor="middle" font-size="19" font-weight="600" fill="#d8dae2">API</text><rect x="802" y="246" width="136" height="44" rx="11" fill="#26301f" stroke="#b9f58b" stroke-width="3"/><text x="870" y="275" text-anchor="middle" font-size="19" font-weight="600" fill="#b9f58b">Billing</text><rect x="992" y="246" width="136" height="44" rx="11" fill="#24262f" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><text x="1060" y="275" text-anchor="middle" font-size="19" font-weight="600" fill="#d8dae2">Accounts</text><rect x="897" y="334" width="136" height="44" rx="11" fill="#24262f" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/><text x="965" y="363" text-anchor="middle" font-size="19" font-weight="600" fill="#d8dae2">Database</text><line x1="870" y1="290" x2="870" y2="408" stroke="#f2b45c" stroke-width="2" stroke-dasharray="4 6"/><rect x="788" y="408" width="164" height="32" rx="16" fill="#2c2517" stroke="#f2b45c" stroke-width="1.5"/><text x="870" y="430" text-anchor="middle" font-size="16" font-weight="600" fill="#f2b45c">ADR-012 decision</text></svg>', narrow: true },
  { file: 'live-share', kicker: 'Vekrun Live Share', title: 'Don’t send screenshots. Send the app.', foot: 'Web · Mobile · Desktop · Included in Vekrun Free' },
];

const page = (i) => `<!doctype html><html><head><style>
@font-face { font-family: Inter; src: url(data:font/woff2;base64,${font}) format('woff2'); font-weight: 100 900; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #1b1c23; color: #f0f0f3; font-family: Inter, sans-serif; padding: 80px; display: flex; flex-direction: column; position: relative; overflow: hidden; }
body::before { content: ''; position: absolute; inset: -200px auto auto -200px; width: 800px; height: 600px; background: radial-gradient(closest-side, rgba(192,244,138,0.10), transparent); }
.brand { display: flex; align-items: center; gap: 18px; font-size: 36px; font-weight: 640; letter-spacing: -0.02em; position: relative; }
.brand svg { width: 60px; height: 60px; }
.k { margin-top: auto; font-size: 28px; color: #b9f58b; font-weight: 500; position: relative; }
h1 { margin-top: 18px; font-size: 84px; line-height: 1.02; font-weight: 640; letter-spacing: -0.045em; max-width: 1000px; position: relative; }
.f { margin-top: 28px; font-size: 24px; color: #a4a6b4; position: relative; }
.art { position: absolute; inset: 0; width: 1200px; height: 630px; }
.narrow h1 { max-width: 640px; font-size: 72px; }
.narrow .f { max-width: 640px; }
.line { position: absolute; left: 0; right: 0; bottom: 0; height: 6px; background: #b9f58b; }
</style></head><body class="${i.narrow ? 'narrow' : ''}">${i.art ?? ''}
<div class="brand">${mark}Vekrun</div>
<p class="k">${i.kicker}</p><h1>${i.title}</h1>${i.foot ? `<p class="f">${i.foot}</p>` : ''}<div class="line"></div>
</body></html>`;

mkdirSync('public/og', { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const i of images) {
  await p.setContent(page(i));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `public/og/${i.file}.png` });
  console.log('wrote', `public/og/${i.file}.png`);
}
await b.close();
