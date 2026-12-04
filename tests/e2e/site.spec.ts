import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const noOverflow = async (page: Page) => {
  const over = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(over, 'page must not scroll horizontally').toBe(false);
};
const purchase = /buy|checkout|subscribe|start trial|free trial|sign up/i;
const statusWords = /\b(in development|planned feature|under consideration|not (yet )?implemented|verified in development|status:)\b/i;

const pages = ['/', '/product/', '/ai-factory/', '/competitive-engineering/', '/pr-guardian/', '/live-share/', '/engineering-memory/', '/how-it-works/', '/teams/', '/before-and-after/', '/pricing/', '/integrations/', '/download/', '/security/', '/abuse/', '/privacy/', '/license/', '/contact/'];

test.describe('every page', () => {
  for (const path of pages) {
    test(`${path} has one h1, a canonical, no overflow, no status labels and nothing for sale`, async ({ page }) => {
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://vekrunapp.com${path}`);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /^https:\/\/vekrunapp\.com\/og\/.+\.png$/);
      const main = page.locator('main');
      await expect(main).not.toContainText(statusWords);
      await expect(main, 'no Planned labels').not.toContainText(/\bPlanned\b/);
      // A marketing site: everything is presented as done. No "coming", "soon", "later" or "not available yet".
      await expect(page.locator('span[title][aria-hidden="true"] > span.font-mono'), 'every brand tile shows its official logo').toHaveCount(0);
      await expect(page.locator('body'), 'no coming-soon copy').not.toContainText(/coming soon|coming later|coming to|not (yet )?available|isn’t available|aren’t available|can’t be bought|no public download|will follow|\byet\b/i);
      await expect(main).not.toContainText(/Vekrun is (free and )?open[- ]source|Apache License|AI-native terminal|Vekrun Personal/i);
      await expect(main, 'no old Cloud or Enterprise plans').not.toContainText(/Peer to peer|Connected Desktops|Dedicated Coordinator|Cloud (plan|tier)|Cloud wishlist|\$99|\$199|Custom pricing|Customer-hosted/i);
      await expect(main).not.toContainText(/requires? (Claude Code|Codex)|(Claude Code|Codex) (is|are) required/i);
      await expect(page.getByRole('link', { name: purchase })).toHaveCount(0);
      await expect(page.getByRole('button', { name: purchase })).toHaveCount(0);
      await expect(page.locator('a[href*="/docs/"], a[href*="/roadmap/"], a[href*="/features/"], a[href*="/cloud/"], a[href*="/benefits/"], a[href*="#cloud-wishlist"]')).toHaveCount(0);
      await noOverflow(page);
    });
  }
});

test.describe('accessibility', () => {
  for (const path of pages) for (const theme of ['dark', 'light'] as const) {
    test(`${path} has no WCAG A or AA violations in the ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript((t) => localStorage.setItem('vekrun-theme', t), theme);
      await page.goto(path);
      await page.evaluate(() => document.querySelectorAll('.reveal,.reveal-group').forEach((e) => e.classList.add('is-visible')));
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
    });
  }
});

test.describe('homepage', () => {
  test('renders the promise, both calls to action, metadata and structured data', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your AI engineering team. From idea to proven software.');
    await expect(page).toHaveTitle('Vekrun · Your AI engineering team. On your machine.');
    const hero = page.locator('main section').first();
    await expect(hero).toContainText('The outcome-driven AI engineering platform');
    await expect(hero).toContainText('Describe what you want. Vekrun plans, builds, tests and delivers it, while you stay in control.');
    await expect(hero.locator('.hero-line span')).toHaveText(['Free for individuals', 'Local-first', 'Your choice of AI']);
    await expect(hero.getByRole('link', { name: 'Request early access' })).toHaveAttribute('href', '/download/');
    await expect(hero.getByRole('link', { name: 'Watch it work' })).toHaveAttribute('href', '#watch');
    await expect(page.locator('#watch')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/default\.png$/);
    const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? '{}')['@type']));
    expect(types).toEqual(expect.arrayContaining(['Organization', 'WebSite', 'SoftwareApplication']));
  });

  test('answers the visitor’s questions in order and closes on the four promises', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main .act-k')).toHaveText(['A real outcome', 'A better way to work', 'Proof, not promises', 'Intelligence that compounds', 'Built for real engineering', 'From one developer to an organization', 'Your AI. Your rules.', 'Connected engineering']);
    await expect(page.locator('main h2.act-h')).toHaveText([
      'From an idea to something you can actually use.',
      'Stop managing AI. Start directing engineering.',
      'Done isn’t an opinion. It’s evidence.',
      'Every task makes the next one smarter.',
      'Your existing codebase. Not just your next side project.',
      'One developer’s discovery. Everyone’s advantage.',
      'Your AI. Your infrastructure. Your decisions.',
    ]);
    await expect(page.locator('main > section')).toHaveCount(9);
    await expect(page.locator('.promise .pr-line')).toHaveText(['Build more.', 'Supervise less.', 'Ship with evidence.', 'Never start from zero again.']);
    await expect(page.locator('.promise')).toContainText('Your AI engineering team. On your terms.');
    await expect(page.locator('#outcomes .og-card h3')).toHaveText(['Build a SaaS product', 'Build mobile experiences', 'Improve existing software', 'Fix and deliver']);
    await expect(page.locator('#evidence').getByRole('link', { name: 'Explore Competitive Engineering' })).toHaveAttribute('href', '/competitive-engineering/');
    await expect(page.locator('#codebase .cb-card h3')).toHaveText(['Understand before changing.', 'Keep experiments isolated.', 'Life interrupts. Work continues.', 'Know what AI costs.', 'See what actually works.']);
    await expect(page.locator('#teams .tg b')).toHaveText(['Less duplicated work', 'Faster onboarding', 'Consistent standards', 'Connected execution']);
    await expect(page.locator('#teams').getByRole('link', { name: 'Explore the Teams experience' })).toHaveAttribute('href', '/teams/');
    await expect(page.locator('#teams').getByRole('link', { name: 'Register Teams interest' })).toHaveAttribute('href', /^mailto:support@vekrunapp\.com\?subject=Vekrun%20Teams%20interest/);
    await expect(page.locator('main')).not.toContainText(/What’s next for Vekrun|coming to Vekrun Free|Work Anywhere is coming/i);
    await expect(page.locator('main')).not.toContainText(/\b(Rust|PostgreSQL)\b/);
  });

  test('the last section shows the models and agents you choose, the machines you run, and all three plans', async ({ page }) => {
    await page.goto('/');
    const sec = page.locator('#control');
    const hub = sec.getByRole('figure', { name: /models and coding agents you choose/ });
    await expect(hub.getByRole('list', { name: 'Models and coding agents you can use' }).locator('li')).toHaveText(['OpenRouter', 'xAI', 'Ollama', 'LM Studio', 'Claude Code', 'Codex', 'Antigravity CLI', 'Grok Build']);
    await expect(hub.getByRole('list', { name: 'Models and coding agents you can use' }).locator('li').filter({ has: page.locator('.logo-glyph, .vendor-glyph, .vendor-img') })).toHaveCount(8);
    await expect(hub).toContainText('Orchestration · Engineering · Verification');
    await expect(hub.getByRole('list', { name: 'Where the work runs' })).toContainText('Your server');
    await expect(sec.locator('#models')).toContainText(/OpenRouter, xAI.*Ollama and LM Studio.*Claude Code, Codex, Antigravity CLI and Grok Build are optional/);
    await expect(sec.locator('#models').getByRole('link', { name: 'All integrations' })).toHaveAttribute('href', '/integrations/');
    await expect(sec.locator('.plan h3')).toHaveText(['Free', 'Teams']);
    await expect(sec.locator('.plan').first()).toContainText('Work Anywhere on your own VPS');
    await expect(sec.locator('.plan.is-teams')).toContainText('Vekrun Cloud or self-hosted');
    await expect(sec.locator('.plans-note').getByRole('link', { name: 'Talk to us' })).toHaveAttribute('href', /^mailto:support@vekrunapp\.com\?subject=Vekrun%20enterprise%20requirements/);
    await expect(sec.locator('.plan').first().getByRole('link', { name: 'Get Vekrun' })).toHaveAttribute('href', '/download/');
    await expect(sec.locator('.plan.is-teams').getByRole('link', { name: 'Register Teams interest' })).toHaveAttribute('href', /subject=Vekrun%20Teams%20interest/);
    await expect(sec.locator('.plan.is-teams').getByRole('link', { name: 'Explore Teams' })).toHaveAttribute('href', '/teams/');
    await expect(sec).toContainText('$49 per developer per month. No base fee, no minimum seats');
    await expect(sec).toContainText('Model provider and infrastructure costs are separate.');
    await expect(page.locator('#codebase')).toContainText('Works in the repositories you already have');
    await expect(page.locator('[data-teams-calc]')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/partner(ed|ship)? with xAI|endorsed by xAI/i);
  });

  test('the hero film ends on a working customer portal with its pull request and evidence', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const f = page.locator('[data-hero-flow]');
    await expect(f).toHaveAttribute('data-demo', 'done');
    await expect(f).toHaveAttribute('data-scene', 'deliver');
    await expect(f.getByRole('list', { name: 'Steps' }).locator('li')).toHaveText(['Request', 'Plan', 'Build', 'Verify', 'Deliver']);
    const end = f.locator('[data-hf-scene="deliver"]');
    await expect(end).toBeVisible();
    for (const t of ['Your plan', 'INV-1042', 'PR #128 · Customer portal', 'Ready for your review', 'Outcome verified · Proof Pack 7f3a9c1', '1 not checked']) await expect(end).toContainText(t);
    await expect(f.locator('[data-hf-scene="request"]')).toBeHidden();
    await noOverflow(page);
  });

  test('the hero film plays every scene without moving the page, and Watch it work replays it', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/');
    const f = page.locator('[data-hero-flow]');
    await f.scrollIntoViewIfNeeded();
    const h = (await f.boundingBox())!.height;
    await expect(f).toHaveAttribute('data-demo', 'playing');
    await expect(f.locator('[data-hf-typed]')).toContainText('customer portal', { timeout: 5_000 });
    for (const s of ['plan', 'build', 'verify', 'deliver']) {
      await expect(f).toHaveAttribute('data-scene', s, { timeout: 12_000 });
      // The current step is lit, Deliver included.
      await expect(f.locator(`[data-hf-step="${s}"]`)).toHaveClass(/is-now/);
    }
    await expect(f.locator('.hf-checks .is-pass')).toHaveCount(6);
    expect(Math.abs((await f.boundingBox())!.height - h)).toBeLessThan(2);
    await page.locator('.home-hero').getByRole('link', { name: 'Watch it work' }).click();
    await expect(f).toHaveAttribute('data-scene', 'request');
    await expect(f).toHaveAttribute('data-demo', 'playing');
  });

  test('a demo pauses with the pause control and resumes', async ({ page }) => {
    await page.goto('/');
    const f = page.locator('[data-hero-flow]');
    await f.scrollIntoViewIfNeeded();
    await expect(f).toHaveAttribute('data-demo', 'playing');
    await f.locator('[data-demo-play]').click();
    await expect(f).toHaveAttribute('data-demo', 'paused');
    await f.locator('[data-demo-play]').click();
    await expect(f).toHaveAttribute('data-demo', 'playing');
  });

  test('the story demos settle on their final states under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const d = page.locator('[data-direct]');
    await expect(d).toHaveAttribute('data-demo', 'done');
    await expect(d.locator('[data-dd-mc]')).toHaveText('8');
    await expect(d.locator('[data-dd-vc]')).toHaveText('2');
    await expect(d.locator('[data-dd-f]')).toHaveText(['Understand', 'Plan', 'Build', 'Verify', 'Repair', 'Deliver']);
    const e = page.locator('[data-evidence]');
    await expect(e).toHaveAttribute('data-demo', 'done');
    await expect(e.locator('[data-ev-state]')).toHaveText('Outcome verified');
    await expect(e.locator('.ev-k')).toHaveText(['The agent says', 'What Vekrun does']);
    await expect(e).not.toContainText('Claimed');
    await expect(e.locator('.ev-group')).toHaveText(['Acceptance criteria Required for the verdict', 'Additional checks Reported alongside']);
    await expect(e.locator('[data-ev-check]')).toHaveCount(6);
    await expect(e.locator('[data-ev-check].is-pass')).toHaveCount(6);
    await expect(e.locator('[data-ev-scope]')).toContainText('Outside the scope agreed for this change');
    await expect(e.locator('.ev-list li.is-pass')).toHaveCount(8);
    await expect(e.locator('.ev-list li.is-none')).toContainText('Not checked');
    await expect(e).toContainText('Passed after repair');
    await expect(e).toContainText('Another customer’s invoice was reachable by changing the URL.');
    await expect(e.locator('[data-ev-pr]')).not.toHaveClass(/is-off/);
    const k = page.locator('#memory [data-compound]');
    await expect(k.locator('[data-kc-week]')).toHaveText('6');
    await expect(k).toContainText('Decisions retained');
    const r = page.locator('[data-recall]');
    await expect(r).toHaveAttribute('data-demo', 'done');
    await expect(r.locator('[data-mr].is-on')).toHaveCount(3);
    await expect(r).toContainText('Add annual billing to the customer portal');
    await expect(r.locator('[data-mr-plan]')).toHaveClass(/is-on/);
  });

  test('every homepage demo reads in full without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(page.locator('[data-hero-flow]')).toContainText('Ready for your review');
    await expect(page.locator('[data-direct]')).toContainText('2 handoffs');
    await expect(page.locator('[data-evidence]')).toContainText('Pull request ready for review');
    await expect(page.locator('[data-recall]')).toContainText('The plan starts with all three lessons applied');
    await expect(page.locator('[data-bento]')).toContainText('$2.38');
    await expect(page.locator('.promise .pr-line').first()).toBeVisible();
    await ctx.close();
  });

  test('the homepage demos all play when they come into view', async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto('/');
    for (const sel of ['[data-hero-flow]', '[data-direct]', '[data-evidence]', '[data-compound]', '[data-recall]']) {
      const d = page.locator(sel).first();
      await d.scrollIntoViewIfNeeded();
      await expect(d, sel).toHaveAttribute('data-demo', /playing|done/);
    }
    for (const sel of ['[data-outcomes]', '[data-bento]', '[data-model-hub]']) {
      const d = page.locator(sel).first();
      await d.scrollIntoViewIfNeeded();
      await expect(d, sel).toHaveClass(/is-live/);
    }
  });

  test('every call to action on the homepage resolves', async ({ page }) => {
    await page.goto('/');
    for (const href of await page.locator('main a.btn, main a.link-more, main a.link-slide').evaluateAll((els) => els.map((e) => e.getAttribute('href')!))) {
      if (href.startsWith('#') || href.startsWith('mailto:')) continue;
      expect((await page.request.get(href.replace(/[?#].*/, ''))).status(), href).toBe(200);
    }
  });
});

test.describe('connected engineering', () => {
  const groups = {
    'Project management': ['Linear', 'Jira', 'Asana', 'GitHub Issues', 'GitLab Issues'],
    'Production monitoring': ['Honeybadger', 'AppSignal', 'Sentry', 'Datadog'],
    'Code hosting and review': ['GitHub', 'GitLab'],
    'Deployment targets': ['Vercel', 'Cloudflare', 'Netlify', 'Render', 'Railway', 'Fly.io', 'Heroku', 'DigitalOcean', 'Hetzner', 'AWS', 'Google Cloud'],
  };

  test('sits between the model hub and the plans, with every tool on its official logo', async ({ page }) => {
    await page.goto('/');
    const c = page.locator('#connected');
    await expect(c.locator('h3.act-h')).toHaveText('From the first signal to the final delivery.');
    expect(await page.evaluate(() => {
      const hub = document.querySelector('[data-model-hub]')!, con = document.querySelector('#connected')!, plans = document.querySelector('#pricing')!;
      return !!(hub.compareDocumentPosition(con) & Node.DOCUMENT_POSITION_FOLLOWING) && !!(con.compareDocumentPosition(plans) & Node.DOCUMENT_POSITION_FOLLOWING);
    })).toBe(true);
    for (const [name, tools] of Object.entries(groups)) {
      const items = c.getByRole('region', { name }).locator('li');
      await expect(items.locator('.ch-name'), name).toHaveText(tools.map((t) => new RegExp(`^${t.replace('.', '\\.')}`)));
      await expect(items.filter({ has: page.locator('.logo-glyph, .vendor-glyph, .vendor-img') }), name).toHaveCount(tools.length);
    }
    await expect(c.getByRole('region', { name: 'Code hosting and review' })).toContainText('Pull requests · PR Guardian · Copilot reviews');
    await expect(c.getByRole('region', { name: 'Code hosting and review' })).toContainText('GitLab');
    await expect(c.getByRole('region', { name: 'Deployment targets' })).toContainText('Each plan waits for your approval');
    await expect(c.locator('.ch-guard')).toContainText('merges only when you explicitly authorize it');
    await expect(c.getByRole('link', { name: 'All integrations' })).toHaveAttribute('href', '/integrations/');
    await expect(c.getByRole('link', { name: 'How PR Guardian works' })).toHaveAttribute('href', '/pr-guardian/');
    await expect(c.getByRole('link', { name: 'How delivery works' })).toHaveAttribute('href', '/product/#delivery');
    await expect(c).not.toContainText(/deployed to production|live in production|Example/);
  });

  test('reads in full without JavaScript, on the finished incident scenario', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    const c = page.locator('[data-connected]');
    await expect(c.locator('[data-ch-node="honeybadger"]')).toContainText('Checkout error');
    await expect(c.locator('[data-ch-node="github"]')).toContainText('Ready for review');
    await expect(c.locator('[data-ch-steps="incident"] li.is-on')).toHaveCount(6);
    await expect(c.locator('[data-ch-cap="incident"]')).toBeVisible();
    await expect(c.locator('.ch-link.is-on')).toHaveCount(2);
    await ctx.close();
  });

  test('each scenario lights only its own tools; deployment stops at your approval', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const c = page.locator('[data-connected]');
    const active = () => c.locator('[data-ch-node].is-active').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.chNode));
    await c.getByRole('button', { name: 'Feature request' }).click();
    await expect(c.getByRole('button', { name: 'Feature request' })).toHaveAttribute('aria-pressed', 'true');
    expect(await active()).toEqual(['linear', 'gitlab']);
    await expect(c.locator('[data-ch-node="gitlab"]')).toContainText('Ready for review');
    await c.getByRole('button', { name: 'PR Guardian' }).click();
    expect(await active()).toEqual(['github']);
    await expect(c.locator('.ch-link.is-ret')).toHaveClass(/is-on/);
    await expect(c.locator('[data-ch-steps="guardian"]')).toContainText('Verified fix pushed, as you authorized');
    await c.getByRole('button', { name: 'Deployment' }).click();
    expect(await active()).toEqual(['vercel']);
    await expect(c.locator('[data-ch-node="vercel"] [data-ch-badge]')).toHaveText('Awaiting approval');
    await expect(c.locator('[data-ch-steps="deploy"] li').last()).toHaveText('Waiting for your approval of this exact plan');
    await expect(c.locator('[data-ch-cap="deploy"]')).toContainText('never approves a deployment');
    await expect(c).toHaveAttribute('data-demo', 'done');
  });

  test('plays the scenarios in turn while on screen, and Replay repeats the current one', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const c = page.locator('[data-connected]');
    await c.scrollIntoViewIfNeeded();
    await expect(c).toHaveAttribute('data-demo', 'playing');
    await expect(c).toHaveAttribute('data-scn', 'incident');
    for (let i = 0; i < 80 && (await c.getAttribute('data-scn')) === 'incident'; i++) await page.clock.runFor(500);
    await expect(c).toHaveAttribute('data-scn', 'feature');
    await c.getByRole('button', { name: 'Replay' }).click();
    await expect(c).toHaveAttribute('data-scn', 'feature');
    await expect(c).toHaveAttribute('data-demo', 'playing');
  });
});

test.describe('homepage anchors and examples', () => {
  test('older homepage links still land on the matching part of the page', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#demo [data-hero-flow]')).toHaveCount(1);
    await expect(page.locator('#journey [data-direct]')).toHaveCount(1);
    await expect(page.locator('#competitive')).toContainText('build both and decide with evidence');
    await expect(page.locator('#team-memory')).toBeVisible();
    for (const id of ['watch', 'demo', 'journey', 'competitive', 'team-memory', 'outcomes', 'direct', 'evidence', 'memory', 'codebase', 'teams', 'control', 'pricing', 'models']) await expect(page.locator(`#${id}`), id).toHaveCount(1);
  });

  test('the homepage carries no Example labels and claims no measurements', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main').getByText(/^Example\b/)).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/\b(benchmark|measured|on average|customers report)\b/i);
  });

  test('the codebase section lists the stacks you already use with their logos', async ({ page }) => {
    await page.goto('/');
    const list = page.getByRole('list', { name: 'Works in the repositories you already have:' });
    await expect(list.getByRole('listitem')).toHaveText(['Rails', 'Laravel', 'Django', 'Next.js', 'Expo', 'Flutter', 'Swift', 'Kotlin', 'and more']);
    await expect(list.locator('li').filter({ has: page.locator('.logo-glyph, .vendor-glyph, .vendor-img') })).toHaveCount(8);
  });

  test('the resume card says the same Work Item continues from the stopped step, reusing completed work', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('#codebase .cb-card').filter({ hasText: 'Life interrupts. Work continues.' });
    await expect(card).toContainText('continue the same one later, from the step where it stopped, reusing completed work wherever it still fits');
  });
});

test.describe('animation runtime', () => {
  const hide = (page: Page, hidden: boolean) => page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, hidden);
  // Steps the installed clock until a demo reaches a state, so the test doesn't depend on when the observer fired.
  const runUntil = async (page: Page, el: ReturnType<Page['locator']>, state: string) => {
    for (let i = 0; i < 80 && (await el.getAttribute('data-demo')) !== state; i++) await page.clock.runFor(500);
    await expect(el).toHaveAttribute('data-demo', state);
  };

  test('a finished loop waits off screen and restarts only when it is seen again', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const d = page.locator('[data-direct]');
    await d.scrollIntoViewIfNeeded();
    await expect(d).toHaveAttribute('data-demo', 'playing');
    await runUntil(page, d, 'done');
    await page.locator('#control').scrollIntoViewIfNeeded();
    // Let the observer report the scroll in real time before the loop comes due.
    await expect.poll(() => d.evaluate((el) => el.getBoundingClientRect().bottom < 0)).toBe(true);
    await page.waitForTimeout(500);
    await page.clock.runFor(10_000);
    await expect(d).toHaveAttribute('data-demo', 'done');
    await d.scrollIntoViewIfNeeded();
    await expect(d).toHaveAttribute('data-demo', 'playing');
  });

  test('a finished loop does not restart in a hidden tab, and playback pauses and resumes with the tab', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const d = page.locator('[data-direct]');
    await d.scrollIntoViewIfNeeded();
    await expect(d).toHaveAttribute('data-demo', 'playing');
    await hide(page, true);
    await expect(d).toHaveAttribute('data-demo', 'paused');
    await hide(page, false);
    await expect(d).toHaveAttribute('data-demo', 'playing');
    await runUntil(page, d, 'done');
    await hide(page, true);
    await page.clock.runFor(10_000);
    await expect(d).toHaveAttribute('data-demo', 'done');
    await hide(page, false);
    await expect(d).toHaveAttribute('data-demo', 'playing');
  });

  test('a tall demo keeps playing while a phone shows its controls rather than its top', async ({ page }) => {
    await page.goto('/');
    const e = page.locator('[data-evidence]');
    await e.scrollIntoViewIfNeeded();
    await expect(e).toHaveAttribute('data-demo', 'playing');
    // Its bottom, with the controls, halfway down the screen: on a phone that is under 35% of the demo.
    await page.evaluate(() => { const r = document.querySelector('[data-evidence]')!.getBoundingClientRect(); window.scrollBy(0, r.bottom - innerHeight / 2); });
    await page.waitForTimeout(600);
    await expect(e).toHaveAttribute('data-demo', 'playing');
  });

  test('a visitor’s pause holds when the demo scrolls away and back', async ({ page }) => {
    await page.goto('/');
    const e = page.locator('[data-evidence]');
    await e.scrollIntoViewIfNeeded();
    await expect(e).toHaveAttribute('data-demo', 'playing');
    await e.locator('[data-demo-play]').click();
    await expect(e).toHaveAttribute('data-demo', 'paused');
    await page.locator('#control').scrollIntoViewIfNeeded();
    await e.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await expect(e).toHaveAttribute('data-demo', 'paused');
    await e.locator('[data-demo-play]').click();
    await expect(e).toHaveAttribute('data-demo', 'playing');
  });

  test('counters and CSS animations hold while a demo is paused', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const k = page.locator('#memory [data-compound]');
    await k.scrollIntoViewIfNeeded();
    await expect(k).toHaveAttribute('data-demo', 'playing');
    await page.clock.runFor(2_500);
    await k.locator('[data-demo-play]').click();
    await expect(k).toHaveAttribute('data-demo', 'paused');
    const held = await k.locator('[data-kc-r]').textContent();
    await page.clock.runFor(3_000);
    await expect(k.locator('[data-kc-r]')).toHaveText(held!);
    expect(await k.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && a.playState === 'running').length)).toBe(0);
  });

  test('the hero plays once and stays on the finished portal, with nothing left animating', async ({ page }) => {
    await page.clock.install();
    await page.goto('/');
    const f = page.locator('[data-hero-flow]');
    await f.scrollIntoViewIfNeeded();
    await expect(f).toHaveAttribute('data-demo', 'playing');
    await runUntil(page, f, 'done');
    await page.clock.runFor(20_000);
    await expect(f).toHaveAttribute('data-demo', 'done');
    await expect(f).toHaveAttribute('data-scene', 'deliver');
    await expect(f.locator('[data-hf-step="deliver"]')).toHaveClass(/is-now/);
    expect(await f.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && a.playState === 'running').length)).toBe(0);
  });

  test('continuous illustrations stop in a hidden tab and start again when it is visible', async ({ page }) => {
    await page.goto('/');
    const running = () => page.evaluate(() => document.getAnimations().filter((a) => a instanceof CSSAnimation && a.playState === 'running').length);
    // Illustrations outside a scripted demo; a finished demo holds still on purpose between loops.
    for (const sel of ['#outcomes', '#codebase', '[data-model-hub]']) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      await expect.poll(running, { message: sel }).toBeGreaterThan(0);
      await hide(page, true);
      await expect.poll(running, { message: sel }).toBe(0);
      await hide(page, false);
      await expect.poll(running, { message: sel }).toBeGreaterThan(0);
    }
  });

  test('under reduced motion, play and replay show the final state instead of animating', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const f = page.locator('[data-hero-flow]');
    await f.getByRole('button', { name: 'Replay' }).click();
    await expect(f).toHaveAttribute('data-demo', 'done');
    await expect(f).toHaveAttribute('data-scene', 'deliver');
    await page.locator('.home-hero').getByRole('link', { name: 'Watch it work' }).click();
    await expect(f).toHaveAttribute('data-demo', 'done');
    const e = page.locator('[data-evidence]');
    await e.locator('[data-demo-play]').click();
    await expect(e).toHaveAttribute('data-demo', 'done');
    await expect(e.locator('[data-ev-state]')).toHaveText('Outcome verified');
  });

  test('after scrolling the whole homepage, nothing animates off screen and the idle page asks for no frames', async ({ page }) => {
    test.setTimeout(90_000);
    await page.addInitScript(() => {
      const w = window as unknown as { __rafs: number };
      w.__rafs = 0;
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (cb) => { w.__rafs++; return raf(cb); };
    });
    await page.goto('/');
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += 600) { await page.mouse.wheel(0, 600); await page.waitForTimeout(120); }
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await page.waitForTimeout(2_000);
    const offscreen = await page.evaluate(() => document.getAnimations()
      .filter((a) => a instanceof CSSAnimation && a.playState === 'running')
      .map((a) => ((a.effect as KeyframeEffect).target as Element))
      .filter((el) => { const r = el.getBoundingClientRect(); return r.bottom < -100 || r.top > window.innerHeight + 100; })
      .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute('class') ?? ''}`));
    expect(offscreen).toEqual([]);
    const before = await page.evaluate(() => (window as unknown as { __rafs: number }).__rafs);
    await page.waitForTimeout(2_000);
    expect(await page.evaluate(() => (window as unknown as { __rafs: number }).__rafs) - before).toBeLessThan(5);
  });
});

test.describe('product models and history', () => {
  test('the Product page explains models in full: native agent first, local models qualified', async ({ page }) => {
    await page.goto('/product/');
    const sec = page.locator('#models');
    const cards = sec.locator('article');
    await expect(cards.first()).toContainText('Vekrun’s native agent');
    await expect(cards.first()).toContainText('OpenRouter');
    await expect(cards.first()).toContainText('xAI');
    await expect(cards.nth(1)).toContainText('Optional');
    await expect(cards.nth(1)).toContainText('Grok Build');
    await expect(cards.nth(1)).toContainText('None of them is required');
    await expect(sec).toContainText('billed by the provider you choose');
    await expect(cards.first().getByText('Download local AI models')).toBeVisible();
    await expect(sec).toContainText('running the entire autonomous Factory on a local model alone is still being certified');
    await expect(sec.getByRole('link', { name: 'Three ways to bring Grok into Vekrun' })).toHaveAttribute('href', '/integrations/#grok');
    const lib = sec.locator('[data-mdl]');
    await expect(lib).not.toContainText('Example');
    for (const t of ['9.0 GB', 'Runs well on this machine', 'Needs 64 GB of memory', 'Too large', 'Installed', 'Downloads through Ollama']) await expect(lib).toContainText(t);
    await expect(sec).toContainText('doesn’t ship its own inference engine');
    await expect(sec).toContainText('doesn’t make every workflow offline');
    await expect(page.locator('main')).not.toContainText('Illustrative product concept');
  });

  test('the architecture explorer shows impact, sources and the Git Time Machine', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/product/');
    const ax = page.locator('#architecture');
    await expect(ax).toContainText('Billing service');
    await expect(ax).toContainText('inferred');
    await expect(ax.locator('.ax-n.is-gone')).toHaveCount(1);
    const revs = ax.locator('[data-rev-pick]');
    await revs.first().check({ force: true });
    await expect(ax.locator('.ax-n.is-ghost').first()).toBeAttached();
    await revs.last().check({ force: true });
    await expect(ax.locator('.ax-n.is-ghost:not(.is-gone)')).toHaveCount(0);
  });
});

test.describe('pricing', () => {
  test('has two plans: Free for individuals and Teams per developer, with Teams emphasized and no checkout', async ({ page }) => {
    await page.goto('/pricing/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/pricing\.png$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Free for you. Teams for your whole organization.');
    await expect(page.locator('main')).toContainText('Powerful AI engineering for every developer. Shared intelligence for every team.');
    await expect(page.locator('.plan h3')).toHaveText(['Free', 'Teams']);
    const [free, teams] = [page.locator('.plan.is-free'), page.locator('.plan.is-teams')];
    await expect(free.locator('.plan-price')).toHaveText(/\$0\s*forever/);
    await expect(free).toContainText('For individual developers');
    await expect(free).toContainText('Your own AI engineering team, running on your machine.');
    await expect(free).toContainText('Your complete personal engineering platform');
    for (const k of ['AI Factory and Coordinator', 'Competitive Engineering', 'Change Impact Intelligence', 'Remote execution on your VPS', 'CLI and MCP integrations', 'Community support']) await expect(free).toContainText(k);
    await expect(free.getByRole('link', { name: 'Get Vekrun' })).toHaveAttribute('href', '/download/');
    await expect(teams.locator('.plan-price')).toHaveText(/\$49\s*\/ developer \/ month/);
    await expect(teams).toContainText('For engineering organizations');
    await expect(teams).toContainText('Your entire engineering team. One shared intelligence.');
    await expect(teams).toContainText('USD · No minimum seats · No base fee');
    await expect(teams).toContainText('No per-agent, per-task or per-PR fees. Bring your own models and compute.');
    await expect(teams).toContainText('Everything in Free, plus');
    await expect(teams.locator('li').first()).toHaveText(/Connected AI Factories/);
    for (const k of ['SSO and role-based access', 'AI spending policies', 'Cloud-hosted or self-hosted', 'Email support']) await expect(teams).toContainText(k);
    await expect(teams.getByRole('link', { name: 'Register Teams interest' })).toHaveAttribute('href', /^mailto:support@vekrunapp\.com\?subject=Vekrun%20Teams%20interest&body=/);
    await expect(teams.getByRole('link', { name: 'Explore Vekrun Teams' })).toHaveAttribute('href', '/teams/');
    expect(await teams.evaluate((el) => getComputedStyle(el).borderTopColor)).not.toBe(await free.evaluate((el) => getComputedStyle(el).borderTopColor));
    await expect(page.locator('.plan.is-enterprise')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/unlimited|SOC 2|end-to-end encrypt|compliance certif|SSO (add-on|is an extra)/i);
  });

  test('offers Teams on Vekrun Cloud or self-hosted, with enterprise requirements as a conversation', async ({ page }) => {
    await page.goto('/pricing/');
    const host = page.locator('#hosting');
    await expect(host.getByRole('heading', { level: 2 })).toHaveText('One platform. Your choice of infrastructure.');
    await expect(host).toContainText('The same Vekrun Teams experience, wherever you choose to run it.');
    await expect(host.getByRole('heading', { level: 3 })).toHaveText(['Vekrun Cloud', 'Self-hosted', 'Have enterprise requirements?']);
    await expect(host.locator('.dc-p.is-hosted')).toContainText('Included with Teams');
    await expect(host.locator('.dc-p.is-hosted')).toContainText('We manage the platform. Your team focuses on building software.');
    await expect(host.getByRole('list', { name: 'Vekrun Cloud includes' }).getByRole('listitem')).toHaveText(['Managed infrastructure', 'Automatic platform updates', 'No server maintenance', 'Shared organizational intelligence']);
    await expect(host.locator('.dc-p.is-customer')).toContainText('Available with Teams');
    await expect(host.locator('.dc-p.is-customer')).toContainText('Run Vekrun on your own infrastructure, inside your security perimeter.');
    await expect(host.getByRole('list', { name: 'Self-hosted includes' }).getByRole('listitem')).toHaveText(['Your infrastructure and data', 'Your network and access policies', 'Dedicated environment', 'Deployment assistance available']);
    await expect(host).toContainText('Talk to us about dedicated deployment, security requirements, custom SLAs and support agreements.');
    await expect(host.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', /^mailto:support@vekrunapp\.com\?subject=Vekrun%20enterprise%20requirements&body=/);
    await expect(host.locator('.dc-topo')).toHaveCount(2);
    await expect(host.locator('.dc-p.is-hosted .dc-mac')).toHaveCount(3);
    await expect(host.locator('.dc-p.is-customer .dc-fence')).toHaveCount(1);
    await expect(host.getByRole('table')).toHaveCount(0);
  });

  test('the Teams calculator charges $49 for every developer', async ({ page }) => {
    await page.goto('/pricing/#teams');
    const calc = page.locator('[data-teams-calc]');
    await expect(calc.getByRole('heading', { level: 3 })).toHaveText('One price. Every developer.');
    await expect(calc).toContainText('Your subscription scales with your team, not how much software you build.');
    const input = calc.getByLabel('Developers on your team');
    await expect(input).toHaveAttribute('type', 'range');
    await expect(input).toHaveAttribute('min', '1');
    await expect(input).toHaveAttribute('max', '100');
    await expect(input).toHaveValue('10');
    const total = calc.locator('[data-total]');
    await expect(total).toHaveText('$490');
    for (const [n, price, year] of [['27', '$1,323', '$15,876'], ['1', '$49', '$588'], ['100', '$4,900', '$58,800']] as const) {
      await input.fill(n);
      await expect(total, `${n} developers`).toHaveText(price);
      await expect(calc.locator('[data-count]')).toHaveText(n);
      await expect(calc.locator('[data-year]')).toHaveText(`${year} annually`);
    }
    await input.fill('27');
    await expect(calc.locator('[data-why]')).toHaveText('27 developers × $49');
    await input.fill('1');
    await expect(calc.locator('[data-why]')).toHaveText('1 developer × $49');
    await input.focus();
    await page.keyboard.press('ArrowRight');
    await expect(total).toHaveText('$98');
    await expect(calc.getByRole('list', { name: 'Example monthly prices' }).getByRole('listitem')).toHaveText([/5 developers\s*\$245/, /10 developers\s*\$490/, /25 developers\s*\$1,225/, /50 developers\s*\$2,450/]);
  });

  test('the calculator reads correctly without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/pricing/');
    await expect(page.locator('[data-teams-calc] [data-total]')).toHaveText('$490');
    await expect(page.locator('[data-teams-calc] [data-why]')).toHaveText('10 developers × $49');
    await expect(page.locator('[data-teams-calc] [data-year]')).toHaveText('$5,880 annually');
    await ctx.close();
  });

  test('Teams interest is a real email with consent and an unsubscribe path', async ({ page }) => {
    await page.goto('/pricing/');
    const go = page.locator('section').filter({ has: page.locator('#go-title') });
    await expect(go.locator('.three li')).toHaveText(['Free for every developer.', '$49 a month per developer for connected teams.', 'Hosted by us or deployed on your infrastructure.']);
    await expect(go.getByRole('link', { name: 'Get Vekrun' })).toHaveAttribute('href', '/download/');
    const href = (await go.locator('[data-teams-interest]').getAttribute('href'))!;
    expect(href).toMatch(/^mailto:support@vekrunapp\.com\?subject=Vekrun%20Teams%20interest&body=/);
    const body = decodeURIComponent(href.split('body=')[1]!);
    expect(body).toContain('Email me about Teams availability');
    expect(body).toContain('Number of developers:');
    expect(body).toContain('Vekrun Cloud or self-hosted (or not sure):');
    await expect(go).toContainText('reply “unsubscribe” to be removed');
    await expect(go.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy/');
    await expect(page.locator('form')).toHaveCount(0);
  });

  test('compares Free and Teams in two columns', async ({ page }) => {
    await page.goto('/pricing/');
    const table = page.getByRole('table');
    await expect(table.locator('thead th')).toHaveText(['Compared', 'Free', 'Teams']);
    await expect(table.locator('tbody tr')).toHaveCount(14);
    await expect(table.getByRole('row', { name: /^Support/ })).toContainText('Community support');
    await expect(table.getByRole('row', { name: /Engineering standards/ })).toContainText('Organization-wide standards for every developer and AI agent');
    await expect(table.getByRole('row', { name: /Proof Packs/ })).toContainText('Shared, verified Proof Packs');
    await expect(table.getByRole('row', { name: /Sign-in and access/ })).toContainText('SSO');
    await expect(table.getByRole('row', { name: /^Hosting/ })).toContainText('Vekrun Cloud, or self-hosted on your infrastructure');
    await expect(table.getByRole('row', { name: /Price/ })).toContainText('$49 per developer per month');
  });

  test('the FAQ covers pricing, hosting, models and compute, and matches its structured data', async ({ page }) => {
    await page.goto('/pricing/');
    await expect(page.locator('details.faq-i summary')).toHaveText([
      'Is Vekrun Free really free?', 'How does Teams pricing work?', 'What does Teams add to Free?', 'Where does Teams run?',
      'Is Vekrun Cloud a separate subscription?', 'We have enterprise requirements. What then?', 'Who pays for AI models and compute?', 'Is SSO an extra cost?',
    ]);
    const price = page.locator('details.faq-i').nth(1);
    await price.locator('summary').click();
    await expect(price).toHaveAttribute('open', '');
    await expect(price).toContainText('1 developer is $49, 10 are $490 and 50 are $2,450');
    const ld = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? '{}')));
    const faqLd = ld.find((d) => d['@type'] === 'FAQPage');
    expect(faqLd.mainEntity.length).toBe(await page.locator('details.faq-i').count());
    const app = ld.find((d) => d['@type'] === 'SoftwareApplication');
    expect(app.offers).toEqual([{ '@type': 'Offer', name: 'Vekrun Free', price: '0', priceCurrency: 'USD' }]);
    await expect(page).toHaveTitle('Pricing: Vekrun Free and Teams · Vekrun');
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toMatch(/Vekrun Teams is \$49 USD per developer per month, with no base fee or minimum seats, on Vekrun Cloud or self-hosted/);
  });

  test('the homepage summarizes both plans and links to Teams', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#pricing .plan h3')).toHaveText(['Free', 'Teams']);
    await expect(page.locator('#pricing')).toContainText('$49 per developer per month. No base fee, no minimum seats');
    for (const path of ['/', '/download/', '/product/', '/contact/', '/pricing/']) {
      await page.goto(path);
      await expect(page.locator('main a[href="/teams/"]').first(), path).toBeVisible();
    }
  });
});

test.describe('how it works', () => {
  test('walks the six stages and keeps the sections old URLs point at', async ({ page }) => {
    await page.goto('/how-it-works/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The workflow, step by step.');
    await expect(page.locator('main section').first().getByRole('link', { name: 'Watch one request become software' })).toHaveAttribute('href', '/#watch');
    await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link')).toHaveText(['Describe', 'Plan and compare', 'Build', 'Verify', 'Deliver', 'Remember']);
    for (const id of ['describe', 'council', 'compare', 'factory', 'verification', 'git', 'inbox', 'remember']) await expect(page.locator(`#${id}`), id).toHaveCount(1);
    await expect(page.locator('#verification')).toContainText('what wasn’t checked');
    await expect(page.locator('#verification')).toContainText('mutation challenge');
    await expect(page.locator('#git')).toContainText('PR Guardian');
  });

  test('the Council seats appear and the decision follows', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/how-it-works/');
    const c = page.locator('[data-council]');
    await c.scrollIntoViewIfNeeded();
    await expect(c).toHaveAttribute('data-demo', 'done');
    await expect(c.locator('[data-cn-seat].is-off')).toHaveCount(0);
    await expect(c.locator('[data-cn-decision]')).toBeVisible();
  });

  test('Inbox approvals work in the demonstration only', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/how-it-works/');
    const ap = page.locator('[data-approvals]');
    await ap.getByRole('tab', { name: /Rotate the webhook signing secret/ }).click();
    await ap.getByRole('button', { name: 'Reject' }).filter({ visible: true }).click();
    await expect(ap.getByText(/Rejected by/).filter({ visible: true }).first()).toBeVisible();
  });

  test('the delivery screenshot loads', async ({ page }) => {
    await page.goto('/how-it-works/');
    const img = page.locator('#factory img[src="/shots/project-delivery-1440.webp"]');
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty('complete', true);
    expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  });
});

test.describe('teams', () => {
  test('leads with shared intelligence and what the team gains, shows hosting and prices Teams per developer', async ({ page }) => {
    await page.goto('/teams/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your entire engineering team. One shared intelligence.');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/teams\.png$/);
    const hero = page.locator('main').locator('section').first();
    await expect(hero.getByRole('link', { name: 'Register Teams interest' })).toHaveAttribute('href', /^mailto:support@vekrunapp\.com\?subject=Vekrun%20Teams%20interest/);
    await expect(hero.getByRole('link', { name: 'See Teams pricing' })).toHaveAttribute('href', '#pricing');
    await expect(hero.locator('.hp b')).toHaveText(['Shared intelligence', 'Connected execution', 'Consistent verification', 'Local-first engineering']);
    await expect(hero).toContainText('Powered by Vekrun Cloud. Managed by us, or self-hosted on your own infrastructure.');
    await expect(hero).toContainText('Vekrun Cloud connects your developers, their AI agents, your engineering knowledge and your workflows into one engineering organization.');
    await expect(hero).toContainText('$49 per developer per month. No base fee, no minimum seats.');
    await expect(page.locator('main h2')).toHaveText([
      'What a connected engineering organization can do.', 'Solved once. Known by everyone.', 'Finish in Toronto. Continue in Berlin.',
      'One engineering organization. Consistent standards.', 'Your engineering team. Wherever you are.',
      'Your engineering work runs on your machines. Your organization stays connected through Vekrun Cloud.', 'A Mac goes offline. The team doesn’t.',
      'Know exactly what’s shared.', 'Your developers. Your identities. Your access rules.', 'One pool of workers. Many developers.', 'Hosted by us. Or on your infrastructure.',
      'One price for the whole organization.', 'Questions.', 'Bring your whole engineering organization.',
    ]);
    await expect(page.locator('#platform .gains li')).toHaveText(['Less duplicated work', 'Shared organizational intelligence', 'Collaboration across time zones', 'Consistent engineering quality', 'Visibility into engineering progress', 'The AI coding agents your developers prefer', 'Connected engineering from anywhere']);
    await expect(page.locator('#architecture')).toContainText('Centralized coordination. Distributed execution.');
    await expect(page.locator('#architecture')).toContainText('Local-first, not local-only.');
    await expect(page.locator('#standards')).toContainText('Every developer and every AI agent works within them from their first task');
    await expect(page.locator('#anywhere .aw-roles b')).toHaveText(['Desktop', 'Mobile', 'Web']);
    await expect(page.locator('#platform .caps > li .cap-c')).toHaveText(['Shared Engineering Memory', 'Shared architectural decisions', 'Organization-wide Factory view', 'Shared Proof Packs', 'Organization policies', 'Shared Workflow Templates', 'Centralized approvals', 'Engineering Insights', 'AI spending policies', 'Asynchronous collaboration']);
    await expect(page.locator('#async h2')).toHaveText('Finish in Toronto. Continue in Berlin.');
    const data = page.locator('#data');
    await expect(data.getByRole('heading', { level: 3 })).toHaveText(['Stays on your Macs', 'Shared through Vekrun Cloud', 'Sent to the model provider you choose']);
    await expect(data).toContainText('Source code and repositories');
    await expect(data).toContainText('Shared Engineering Memory, as your sharing policies allow');
    await expect(data).toContainText('Under your own accounts and their terms');
    await expect(page.locator('main'), 'no absolute data guarantees').not.toContainText(/never through Vekrun Cloud|nothing leaves|never lost|never silently overwritten/i);
    await expect(page.locator('#offline h2')).toHaveText('A Mac goes offline. The team doesn’t.');
    await expect(page.locator('#offline')).toContainText('Conflicting decisions come to the team for review');
    const host = page.locator('#hosting');
    await expect(host.getByRole('heading', { level: 2 })).toHaveText('Hosted by us. Or on your infrastructure.');
    await expect(host.getByRole('heading', { level: 3 })).toHaveText(['Vekrun Cloud', 'Self-hosted']);
    await expect(host).toContainText('Included with Teams');
    await expect(host).toContainText('Available with Teams');
    await expect(host.getByRole('row', { name: /Infrastructure ownership/ })).toContainText('Vekrun');
    await expect(host.getByRole('row', { name: /Backups and recovery/ })).toContainText('You');
    await expect(host.getByRole('row', { name: /Application support/ }).locator('td')).toHaveText(['Vekrun', 'Vekrun']);
    await expect(host.getByRole('link', { name: 'Talk to us' })).toHaveAttribute('href', /^mailto:support@vekrunapp\.com\?subject=Vekrun%20enterprise%20requirements/);
    await expect(page.locator('body'), 'no Vekrun Cloud internals').not.toContainText(/Rust|PostgreSQL/);
    for (const h of ['Every lesson becomes organizational intelligence.', 'More than shared docs or chat history.']) await expect(page.getByRole('heading', { name: h })).toBeVisible();
    await expect(page.locator('#shared-memory .better > li')).toHaveCount(4);
    await expect(page.locator('#sso')).toContainText('Microsoft Entra ID, Google Workspace, Okta');
    await expect(page.locator('#sso')).toContainText('SSO is part of Teams, not an add-on.');
    const pricing = page.locator('#pricing');
    await expect(pricing.locator('.tp-price')).toHaveText(/\$49\s*USD \/ developer \/ month/);
    await expect(pricing.locator('.tp-inc')).toHaveText('No base fee. No minimum seats.');
    await expect(pricing.locator('.tp-extra')).toHaveText('Bring your own models and compute.');
    await expect(pricing.locator('.tp-card')).toContainText('Vekrun Cloud included, or self-hosted');
    await expect(pricing.locator('.tp-card')).toContainText('Email support');
    await expect(pricing.locator('.tp-card')).toContainText('Vekrun Cloud is included with Teams.');
    await expect(page.locator('main'), 'no terms page to point at').not.toContainText(/subscription terms/i);
    await expect(page.locator('#shared-memory .tc')).toContainText('Stop solving the same problems twice.');
    await expect(page.locator('#standards .tc a').first()).toHaveAttribute('href', /^mailto:/);
    await expect(pricing.locator('.tp-ent h3')).toHaveText('Have enterprise requirements?');
    await expect(pricing.locator('.tp-ent')).toContainText('dedicated deployment, security requirements, custom SLAs and support agreements');
    await expect(pricing.locator('.tp-ent').getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', /subject=Vekrun%20enterprise%20requirements/);
    await expect(pricing.locator('[data-teams-calc] [data-total]')).toHaveText('$490');
    await expect(pricing.getByRole('link', { name: 'Compare Teams with Vekrun Free' })).toHaveAttribute('href', '/pricing/#compare');
    await expect(page.locator('main')).not.toContainText(/SOC 2|end-to-end encrypt|guarantee(d|s)? (security|correct)|uptime|data residency|99\.9|Enterprise brings|custom pricing/i);
    await expect(page.locator('details.faq-i')).toHaveCount(10);
    const ld = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent ?? '{}')));
    expect(ld.find((d) => d['@type'] === 'FAQPage').mainEntity.length).toBe(10);
    await expect(page.getByRole('heading', { name: 'Bring your whole engineering organization.' })).toBeVisible();
  });

  test('the organization network highlights a developer and settles under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/teams/');
    const net = page.locator('[data-orgnet]');
    await expect(net).toHaveAttribute('data-demo', 'done');
    await expect(net).toContainText('Each Factory runs on its developer’s Mac.');
    await expect(net.locator('.on-hub')).toContainText('One shared intelligence');
    await expect(net.getByRole('list', { name: 'Team activity' }).getByRole('listitem')).toHaveCount(6);
    for (const k of ['Proof Pack 9c41a7e', 'handed WI-214 to Kenji', 'safeguard', 'payments-sdk 4.2', 'organization knowledge', 'sequenced']) await expect(net).toContainText(k);
    await expect(net.locator('[data-dev]')).toHaveCount(6);
    await expect(net.locator('[data-pk-count]')).toHaveText('2');
    const ana = net.getByRole('button', { name: 'Highlight Ana’s connections' });
    await ana.click();
    await expect(ana).toHaveAttribute('aria-pressed', 'true');
    if ((page.viewportSize()?.width ?? 0) >= 960) await expect(net.locator('.on-spokes line.is-hl')).toHaveCount(1);
  });

  test('the architecture, handoff and offline demos settle on their final state under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/teams/');
    const arch = page.locator('[data-arch]');
    await expect(arch).toHaveAttribute('data-demo', 'done');
    await expect(arch.locator('[data-ca-dev]')).toHaveCount(3);
    await expect(arch.locator('.ca-lock')).toHaveText(['Local by default', 'Local by default', 'Local by default']);
    await expect(arch.locator('[data-ca-now]')).toHaveText('Marco approved WI-214 for Ana');
    const sun = page.locator('[data-sun]');
    await sun.scrollIntoViewIfNeeded();
    await expect(sun).toHaveAttribute('data-demo', 'done');
    await expect(sun).toHaveAttribute('data-phase', 'morning');
    await expect(sun.locator('[data-clock="toronto"]')).toHaveText('2:10 am');
    await expect(sun.locator('[data-clock="berlin"]')).toHaveText('8:10 am');
    await expect(sun.locator('[data-lena-go]')).toHaveText('Continuing WI-231 with Ana’s plan, decisions and evidence.');
    const off = page.locator('[data-offline]');
    await off.scrollIntoViewIfNeeded();
    await expect(off).toHaveAttribute('data-demo', 'done');
    await expect(off.locator('[data-os-ev]')).toHaveCount(5);
    await expect(off.locator('.os-mac.is-off')).toHaveCount(0);
    await expect(off.locator('[data-mac="kenji"]')).toContainText('Synchronized · 3 changes');
    await expect(off).toContainText('Both edits come to the team for review.');
  });

  test('the knowledge, standards and anywhere demos settle on their final state under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/teams/');
    const kc = page.locator('[data-compound]');
    await kc.scrollIntoViewIfNeeded();
    await expect(kc).toHaveAttribute('data-demo', 'done');
    await expect(kc.locator('[data-kc-week]')).toHaveText('12');
    const reuse = Number((await kc.locator('[data-kc-r]').textContent())!.replace(/,/g, ''));
    expect(reuse).toBeGreaterThan(100);
    await expect(kc.locator('.kc-nodes circle:not(.is-on)')).toHaveCount(0);
    const sd = page.locator('[data-standards]');
    await sd.scrollIntoViewIfNeeded();
    await expect(sd).toHaveAttribute('data-demo', 'done');
    await expect(sd.locator('[data-rule]')).toHaveCount(6);
    await expect(sd.locator('[data-sd-pol="jordan"]')).toHaveText('6');
    await expect(sd.locator('[data-sd-applied]')).toHaveText('6');
    await expect(sd.locator('[data-sd-ev].is-on')).toHaveCount(7);
    await expect(sd).toContainText('Security review requested');
    const aw = page.locator('[data-anywhere-cloud]');
    await aw.scrollIntoViewIfNeeded();
    await expect(aw).toHaveAttribute('data-demo', 'done');
    await expect(aw).toHaveAttribute('data-step', 'web');
    await expect(aw.locator('[data-aw-mac]')).toHaveText('Verified · Proof Pack 7a1c3e9');
    await expect(aw.locator('[data-aw-wi]')).toHaveText('Merged');
    await expect(aw.locator('[data-aw-say]')).toHaveText('WI-240 verified and ready to merge');
    await expect(aw.getByRole('link', { name: /App Store|Google Play|Download/i })).toHaveCount(0);
  });

  test('the shared memory story steps through three developers and keeps restricted and superseded records out of context', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/teams/');
    await expect(page.locator('[data-mstory]')).toHaveAttribute('data-demo', 'done');
    if ((page.viewportSize()?.width ?? 0) >= 896) {
      await expect(page.locator('[data-mstory] .ms-fl-hub')).toContainText('Shared Engineering Memory');
      await expect(page.locator('[data-mstory] [data-fl-line="3"]')).toHaveCSS('background-color', /rgb/);
    }
    const ms = page.locator('[data-mstory]');
    await ms.scrollIntoViewIfNeeded();
    await expect(ms).toHaveAttribute('data-demo', 'done');
    await expect(ms).toHaveAttribute('data-step', '3');
    for (const k of ['Verified', 'Inferred', 'Superseded', 'a41c9e2', 'Billing only']) await expect(ms).toContainText(k);
    await ms.getByRole('button', { name: /Show step 1/ }).click();
    await expect(ms).toHaveAttribute('data-step', '1');
    await ms.getByRole('button', { name: /Show step 2/ }).click();
    await expect(ms).toHaveAttribute('data-step', '2');
  });

  test('the SSO example revokes and restores access, and the diagrams settle under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/teams/');
    const sso = page.locator('[data-sso]');
    await sso.scrollIntoViewIfNeeded();
    await expect(sso).toHaveAttribute('data-demo', 'done');
    for (const k of ['Entra ID', 'Google Workspace', 'Okta']) await expect(sso).toContainText(k);
    await expect(sso).toHaveAttribute('data-revoked', '');
    await sso.getByRole('button', { name: 'Restore Priya’s access' }).click();
    await expect(sso).not.toHaveAttribute('data-revoked', '');
    await sso.getByRole('button', { name: 'Revoke Priya’s access' }).click();
    await expect(sso).toHaveAttribute('data-revoked', '');
    await expect(sso.locator('[data-audit]')).toContainText('revoked');
    await expect(page.locator('[data-pool]')).toHaveAttribute('data-step', '3');
  });
});

test.describe('competitive engineering', () => {
  test('compares approaches from one commit, shows passed, failed and unchecked criteria, and says when nothing qualifies', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/product/');
    const cx = page.locator('[data-compete]');
    await cx.scrollIntoViewIfNeeded();
    await expect(cx).toHaveAttribute('data-demo', 'done');
    await expect(cx).not.toContainText('Example data');
    const panel = cx.getByRole('tabpanel').filter({ visible: true });
    // The same comparison as the Competitive Engineering page.
    await expect(panel).toContainText('Prevent duplicate payment processing');
    await expect(panel).toContainText('Both start from e93d1c7');
    for (const t of ['Codex', 'Claude Code', 'Database uniqueness', 'Distributed locking', 'Recommended: A']) await expect(panel).toContainText(t);
    for (const st of ['Passed', 'Failed', 'Not checked']) await expect(panel.locator('.sr-only', { hasText: st }).first()).toBeAttached();
    // The unchecked peak-traffic measurement sits outside the four required criteria.
    const checksA = panel.getByRole('list', { name: 'Checks for approach A' });
    await expect(checksA.locator('li')).toHaveCount(4);
    await expect(checksA).not.toContainText('Peak-traffic');
    const extraA = panel.getByRole('list', { name: 'Additional measurements for approach A' });
    await expect(extraA).toContainText('Peak-traffic load');
    await expect(extraA).toContainText('Not measured');
    await expect(panel.locator('.cx-extra').first()).toContainText('Additional measurement · not required');
    await expect(panel.getByRole('button', { name: 'Choose B' })).toHaveCount(0);
    await panel.getByRole('button', { name: 'Choose A' }).click();
    await expect(panel.getByRole('button', { name: 'Choose A' })).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.locator('[data-chosen]')).toContainText('You chose A');
    await panel.getByRole('button', { name: 'Revise B once' }).click();
    await expect(panel.getByRole('button', { name: 'Choose A' })).toHaveAttribute('aria-pressed', 'false');
    await expect(panel.locator('[data-chosen]')).toContainText('rebuilt once from the same commit');
    await cx.getByRole('tab', { name: 'Neither qualifies' }).click();
    await expect(cx.getByRole('tab', { name: 'Neither qualifies' })).toHaveAttribute('aria-selected', 'true');
    await expect(cx.getByRole('tabpanel').filter({ visible: true })).toContainText('No recommendation');
    await cx.getByRole('tab', { name: 'Neither qualifies' }).press('ArrowLeft');
    await expect(cx.getByRole('tab', { name: 'One approach qualifies' })).toBeFocused();
  });
});

test.describe('conversion paths', () => {
  test('/ offers the plans, then closes on the four promises with early access', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('section[aria-labelledby="next-title"]')).toHaveCount(0);
    const plans = page.locator('#control');
    await expect(plans.getByRole('link', { name: 'Compare plans' })).toHaveAttribute('href', '/pricing/');
    await expect(plans).toContainText('Early access is by email');
    const last = page.locator('main > section').last();
    await expect(last).toContainText('Never start from zero again.');
    await expect(last.getByRole('link', { name: 'Request early access' })).toHaveAttribute('href', '/download/');
    await expect(last.getByRole('link', { name: 'Watch it work' })).toHaveAttribute('href', '#watch');
  });
  for (const path of ['/how-it-works/', '/before-and-after/', '/integrations/']) {
    test(`${path} ends with early access and pricing`, async ({ page }) => {
      await page.goto(path);
      const next = page.locator('section[aria-labelledby="next-title"]');
      await expect(next.getByRole('link', { name: 'Request early access' })).toHaveAttribute('href', '/download/');
      await expect(next.getByRole('link', { name: 'See pricing' })).toHaveAttribute('href', '/pricing/');
      await expect(next).toContainText('Early access is by email');
    });
  }
});

test.describe('live share and privacy', () => {
  test('privacy says what Live Share relays and how interest emails are handled', async ({ page }) => {
    await page.goto('/privacy/');
    await expect(page.locator('main')).not.toContainText('passes through no Vekrun server');
    await expect(page.locator('#live-share')).toHaveText('Live Share');
    for (const t of ['What stays local.', 'What the gateway relays.', 'What the gateway keeps.', 'Teams interest', 'unsubscribe', 'No cookies, analytics', 'Teams connects your developers through Vekrun Cloud']) await expect(page.locator('main')).toContainText(t);
    await page.goto('/security/');
    await expect(page.locator('#live-share')).toHaveText('Live Share goes through our gateway');
  });

  test('integrations put the native agent first, mark coding agents optional and list nothing unfinished as shipped', async ({ page }) => {
    await page.goto('/integrations/');
    const h2s = page.locator('main h2');
    await expect(h2s.nth(0)).toHaveText('Model providers');
    await expect(h2s.nth(1)).toHaveText('Optional coding agents');
    const models = page.locator('section[aria-labelledby="g-models"]');
    for (const [n, tag] of [['OpenRouter', 'Gateway'], ['xAI', 'Direct'], ['Ollama', 'Local'], ['LM Studio', 'Local']]) await expect(models.locator('li', { hasText: n })).toContainText(tag);
    await expect(page.locator('main')).toContainText('None of them is required');
    await expect(page.locator('main')).toContainText('Antigravity CLI');
    await expect(page.locator('main')).toContainText('Grok Build');
    await expect(page.locator('main')).toContainText('xAI');
    await expect(page.locator('main')).not.toContainText(/Gemini CLI|Kamal|Vercel|PagerDuty/);
    await expect(page.getByRole('heading', { name: 'Work and delivery tools.' })).toBeVisible();
    const hosting = page.locator('#hosting');
    for (const n of ['Hetzner', 'DigitalOcean', 'Vultr', 'Akamai Linode', 'AWS', 'Any existing server']) await expect(hosting).toContainText(n);
    await expect(hosting).toContainText('not services Vekrun reads from or reports to');
    await expect(page.locator('section[aria-labelledby="g-pm"]')).toContainText('tools your agents can use in Asana');
  });
});

test.describe('integrations search', () => {
  test('filters the catalogue as you type, says how many match and offers a way forward when nothing does', async ({ page }) => {
    await page.goto('/integrations/');
    const q = page.getByRole('searchbox', { name: 'Search integrations' });
    await expect(q).toBeVisible();
    await q.fill('grok');
    await expect(page.locator('[data-finder-n]')).toHaveText(/\d+ match/);
    await expect(page.locator('#grok')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="g-agents"]')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="g-agents"] li', { hasText: 'Grok Build' })).toBeVisible();
    await expect(page.locator('section[aria-labelledby="g-agents"] li', { hasText: 'Codex' })).toBeHidden();
    await expect(page.locator('section[aria-labelledby="g-pm"]')).toBeHidden();
    await q.fill('hetzner');
    await expect(page.locator('#hosting li', { hasText: 'Hetzner' })).toBeVisible();
    await expect(page.locator('#grok')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Work and delivery tools.' })).toBeVisible();
    await q.fill('zzzz');
    await expect(page.locator('[data-finder-none]')).toBeVisible();
    await expect(page.locator('[data-finder-n]')).toHaveText('0 matches');
    await q.fill('');
    await expect(page.locator('section[aria-labelledby="g-pm"]')).toBeVisible();
    await expect(page.locator('[data-finder-none]')).toBeHidden();
    await noOverflow(page);
  });

  test('lists everything without JavaScript and hides the search box', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/integrations/');
    await expect(page.locator('[data-finder]')).toBeHidden();
    for (const n of ['OpenRouter', 'Grok Build', 'Jira', 'Sentry', 'Hetzner']) await expect(page.locator('main')).toContainText(n);
    await ctx.close();
  });
});

test.describe('product', () => {
  test('explains three separate routes to Grok, each with its own sign-in and billing, and claims no endorsement', async ({ page }) => {
    await page.goto('/integrations/');
    const g = page.locator('#grok');
    await expect(g.getByRole('heading', { level: 2 })).toHaveText('Three ways to bring Grok into Vekrun.');
    await expect(g.getByRole('heading', { level: 3 })).toHaveText(['Grok Build, as a coding agent', 'Grok models, directly through xAI', 'Grok models, through OpenRouter']);
    const cards = g.locator('.grok li');
    await expect(cards.nth(0)).toContainText('Vekrun keeps the plan, the permissions, the verification and the delivery');
    await expect(cards.nth(1)).toContainText('native agent, the Council and the Factory');
    await expect(cards.nth(1)).toContainText('never tied to one version');
    await expect(cards.nth(1)).toContainText('Billed by xAI');
    await expect(cards.nth(2)).toContainText('Billed by OpenRouter');
    await expect(g).toContainText('isn’t affiliated with or endorsed by xAI');
    const native = page.locator('section[aria-labelledby="g-models"]');
    const agents = page.locator('section[aria-labelledby="g-agents"]');
    await expect(native.locator('.tiles')).toContainText('xAI');
    await expect(native.locator('.tiles')).not.toContainText('Grok Build');
    await expect(agents.locator('.tiles')).toContainText('Grok Build');
    // Official marks, not monograms: one file per theme, exactly as the owner provides them.
    for (const tile of [native.locator('.tiles li', { hasText: 'xAI' }), agents.locator('.tiles li', { hasText: 'Grok Build' })]) {
      await expect(tile.locator('.vendor-glyph svg').filter({ visible: true })).toHaveCount(1);
      await expect(tile.locator('.font-mono')).toHaveCount(0);
    }
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /xAI.*Grok Build/);
  });

  test('explains local models in full, qualified', async ({ page }) => {
    await page.goto('/product/');
    const sec = page.locator('#models');
    for (const t of ['Discover models', 'Download from Vekrun', 'Run locally', 'Connect cloud models', 'Choose per workflow', 'Change your setup']) await expect(sec.getByRole('heading', { name: t })).toBeVisible();
    await expect(sec).toContainText('still being certified');
  });

  test('is organised as an explorer and seven numbered chapters, and keeps every section the old URLs point at', async ({ page }) => {
    await page.goto('/product/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/The entire engineering lifecycle\.\s*One intelligent workspace\./);
    await expect(page.locator('main')).toContainText('Coding agents write software. Vekrun coordinates the engineering around it.');
    await expect(page.getByRole('navigation', { name: 'On this page' }).getByRole('link')).toHaveText(['02Explore', '03Think', '04Build', '05Prove', '06Deliver', '07Remember', '08Collaborate', '09Control']);
    await expect(page.locator('.ch-n')).toHaveText(['02 · Explore', '03 · Think', '04 · Build', '05 · Prove', '06 · Deliver', '07 · Remember', '08 · Collaborate', '09 · Control']);
    for (const id of ['collaborate', 'models', 'council', 'competitive', 'experiments', 'improvement-lab', 'memory', 'architecture', 'production', 'live-share', 'browser', 'proof', 'high-assurance', 'delivery', 'guardian', 'templates', 'board', 'work-anywhere', 'environments', 'voice', 'apps', 'stack', 'mobile', 'tools', 'vekrun-to-vekrun', 'factory-map', 'verification', 'deploy', 'time-machine', 'spending', 'security', 'infrastructure']) await expect(page.locator(`#${id}`), id).toHaveCount(1);
    for (const href of await page.locator('#explore a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) await expect(page.locator(href), href).toHaveCount(1);
    await expect(page.locator('main')).not.toContainText(/\b(Planned|In development|Not implemented|Building now|coming soon|Illustrative|Concept)\b/);
    await expect(page.locator('main .cx-tag, main .wa-tag, main .lib-tag, main .on-tag')).toHaveCount(0);
  });

  test('the explorer, verification and Proof Pack respond to visitors', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/product/');
    const ex = page.locator('#explore');
    await ex.getByRole('tab', { name: 'Fix a production bug' }).click();
    await expect(ex.getByRole('tab', { name: 'Fix a production bug' })).toHaveAttribute('aria-selected', 'true');
    const cs = page.locator('[data-criteria]');
    await cs.getByRole('tab', { name: 'Partially verified' }).click();
    await expect(cs.getByRole('tabpanel').filter({ visible: true })).toContainText('Partially verified: 2 of 4');
    await cs.getByRole('tab', { name: 'Partially verified' }).press('ArrowRight');
    await expect(cs.getByRole('tab', { name: 'Outcome verified' })).toBeFocused();
    const pi = page.locator('[data-proof]');
    await pi.getByRole('tab', { name: /Gaps/ }).click();
    await expect(pi.getByRole('tabpanel').filter({ visible: true })).toContainText('never hidden');
    const ps = page.locator('[data-platforms]');
    await ps.getByRole('tab', { name: 'Android' }).click();
    await expect(ps.getByRole('tabpanel').filter({ visible: true })).toContainText('Android emulator');
  });

  test('deployment waits for its own approval and model roles can be reassigned', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/product/');
    const dp = page.locator('[data-deploy-plan]');
    await expect(dp).toContainText('Waiting for your approval');
    await expect(dp).toContainText('Merging a pull request never deploys');
    await dp.getByRole('radio', { name: /Fly\.io/ }).click();
    await expect(dp).toContainText('fly.toml found');
    await expect(page.locator('#deploy')).not.toContainText(/deployed to production|deploy succeeded/i);
    const mr = page.locator('[data-model-roles]');
    await mr.getByRole('tab', { name: /Verification/ }).click();
    await mr.getByRole('radio', { name: /Codex/ }).click();
    await expect(mr.getByRole('tab', { name: /Verification/ })).toContainText('Codex');
    await expect(page.locator('#guardian')).toContainText('merges only when you’ve explicitly allowed it');
    await expect(page.locator('[data-spend]')).toContainText('Blocked before it ran');
  });

  test('every product demo reaches its final state under reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/product/');
    for (const sel of ['[data-lifecycle]', '[data-guardian]', '[data-memory-graph] [data-run]', '[data-verify-film]', '[data-time-machine]', '[data-spend]', '[data-compete]', '[data-anywhere]']) await expect(page.locator(sel).first(), sel).toHaveAttribute('data-demo', 'done');
    await expect(page.locator('[data-guardian] [data-pr-state]')).toHaveText('All checks passed');
    await expect(page.locator('[data-memory-graph]')).toHaveClass(/is-recall/);
  });

  test('demos pause off screen and respect the pause button', async ({ page }) => {
    await page.goto('/product/');
    const g = page.locator('[data-guardian]');
    await expect(g).not.toHaveAttribute('data-demo', 'playing');
    await g.scrollIntoViewIfNeeded();
    await expect(g).toHaveAttribute('data-demo', 'playing');
    await g.getByRole('button', { name: 'Pause or play the demonstration' }).click();
    await expect(g).toHaveAttribute('data-demo', 'paused');
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(g).not.toHaveAttribute('data-demo', 'playing');
  });

  test('real screenshots load and Live Share leads to its own page', async ({ page }) => {
    await page.goto('/product/');
    const img = page.locator('#browser img[src="/shots/browser-annotate-1440.webp"]');
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty('complete', true);
    expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    const ls = page.locator('#live-share');
    await expect(ls).toContainText('Don’t send screenshots. Send the app.');
    await expect(ls.getByRole('link', { name: 'Explore Live Share' })).toHaveAttribute('href', '/live-share/');
    await expect(page.locator('#connected').getByRole('link', { name: 'Explore Vekrun Teams' })).toHaveAttribute('href', '/teams/');
    await expect(page.locator('#security').getByRole('link', { name: /security/i })).toHaveAttribute('href', '/security/');
    await expect(page.locator('#memory')).toContainText('Obsidian');
  });

  test('keeps CI distinct from verification and makes no unsupported claims', async ({ page }) => {
    await page.goto('/product/');
    const g = page.locator('[data-guardian]');
    await g.scrollIntoViewIfNeeded();
    await expect(g.locator('[data-pr-state]')).toHaveText('CI running', { timeout: 15_000 });
    await expect(g.locator('[data-pr-state]')).toHaveText('All checks passed', { timeout: 5_000 });
    await expect(page.locator('#handoff .ah-agents li')).toHaveText(['Claude Code', 'Codex']);
    await expect(page.locator('#handoff')).not.toContainText(/Antigravity|Grok Build/);
    await expect(page.locator('#deploy')).not.toContainText(/rollback ready/i);
    await expect(page.locator('#experiments')).not.toContainText(/\d+ ?ms/);
    await expect(page.locator('#infrastructure')).not.toContainText(/mobile|the web|browser/i);
  });

  test('gives the connected-teams network the full width on wide screens', async ({ page, isMobile }) => {
    test.skip(!!isMobile, 'phones stack every section');
    await page.goto('/product/');
    const box = await page.locator('#connected [data-orgnet]').boundingBox();
    expect(box!.width).toBeGreaterThan(900);
  });

  test('closes with the central pricing', async ({ page }) => {
    await page.goto('/product/');
    const close = page.locator('.close');
    await expect(close).toContainText('Not another coding session.');
    for (const t of ['$0', '$49', 'per developer per month', 'No minimum seats', 'No base fee', 'No per-agent, per-task or per-PR fees', 'Vekrun Cloud included', 'Self-hosting available', 'Model and infrastructure costs are separate']) await expect(close).toContainText(t);
    await expect(close.getByRole('link', { name: 'Explore Teams' })).toHaveAttribute('href', '/teams/');
    await expect(close.getByRole('link', { name: 'Get Vekrun' })).toHaveAttribute('href', '/download/');
    await expect(close.getByRole('link', { name: 'See pricing' })).toHaveAttribute('href', '/pricing/');
    await expect(close).toContainText('Early access is by email');
  });
});

test.describe('platforms', () => {
  test('lists macOS as the platform, with no other platforms promised', async ({ page }) => {
    await page.goto('/');
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(ld).toContain('"operatingSystem":"macOS"');
    expect(ld).not.toMatch(/Windows|Linux/);
    await page.goto('/download/');
    await expect(page.locator('main')).toContainText('Apple Silicon and Intel Macs, by early access invitation');
    await expect(page.getByRole('list', { name: 'What to expect from early access' })).toContainText('Apple Silicon or Intel');
    await expect(page.locator('main')).not.toContainText(/batch|waitlist position|within \d+ days/i);
    await expect(page.locator('main')).not.toContainText(/Windows|Linux/);
  });
});

test.describe('before and after', () => {
  test('is a real page with eight moments and an honest note', async ({ page }) => {
    await page.goto('/before-and-after/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stop managing AI agents. Start directing engineering.');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/before-and-after\.png$/);
    await expect(page.locator('.ba-row')).toHaveCount(8);
    await expect(page.locator('main')).toContainText('Illustrative comparisons, not customer quotes.');
    await expect(page.locator('main blockquote, main q')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/\d+\s?%|\d+x faster|hours saved/i);
  });

  test('the day comparison switches with the mouse and the keyboard', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/before-and-after/');
    const tabs = page.getByRole('tablist', { name: 'Compare an engineering day' });
    await expect(tabs.getByRole('tab', { name: 'With Vekrun' })).toHaveAttribute('aria-selected', 'true');
    await tabs.getByRole('tab', { name: 'Before' }).click();
    await expect(page.locator('#dc-before')).toBeVisible();
    await expect(page.locator('#dc-after')).toBeHidden();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.getByRole('tab', { name: 'With Vekrun' })).toBeFocused();
    await expect(page.locator('#dc-after')).toContainText('Review the Proof Pack');
  });
});

test.describe('navigation and theme', () => {
  test('the desktop header has Product, Teams, Pricing and Integrations, and Get Vekrun', async ({ page, isMobile }) => {
    test.skip(isMobile, 'desktop navigation only');
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav.getByRole('link')).toHaveText(['Product', 'Teams', 'Pricing', 'Integrations']);
    const foot = page.locator('footer');
    for (const l of ['How It Works', 'Before & After']) await expect(foot.getByRole('link', { name: l })).toBeVisible();
    await expect(page.locator('header').getByRole('link', { name: 'Get Vekrun' })).toHaveAttribute('href', '/download/');
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeHidden();
    for (const l of await nav.getByRole('link').all()) {
      const href = (await l.getAttribute('href'))!;
      expect((await page.request.get(href)).status(), href).toBe(200);
    }
    await page.goto('/pricing/');
    await expect(nav.getByRole('link', { name: 'Pricing' })).toHaveAttribute('aria-current', 'page');
  });

  test('the phone menu lists the destinations and closes on Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'mobile only');
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    const mnav = page.getByRole('navigation', { name: 'Primary, mobile' });
    await expect(mnav).toBeVisible();
    for (const label of ['Product', 'Teams', 'Pricing', 'Integrations', 'Get Vekrun']) await expect(mnav.getByRole('link', { name: label })).toBeVisible();
    await expect(mnav).not.toContainText(/Docs|Roadmap|Benefits/);
    await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(mnav).toBeHidden();
    await noOverflow(page);
  });

  test('the footer has the utility links and no Docs or Roadmap', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('footer');
    for (const label of ['Teams', 'Before & After', 'Integrations', 'Get Vekrun', 'Security', 'Report Abuse', 'Privacy', 'Licence', 'Contact']) await expect(footer.getByRole('link', { name: label, exact: true })).toBeVisible();
    await expect(footer).not.toContainText(/Docs|Documentation|Roadmap|Benefits/);
  });

  test('theme choice switches, persists and can follow the system again', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    const theme = page.getByRole('group', { name: 'Theme' }).first();
    await theme.getByRole('button', { name: 'Use light theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(theme.getByRole('button', { name: 'Use light theme' })).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.goto('/pricing/');
    await expect(html).toHaveAttribute('data-theme', 'light');
    await page.getByRole('group', { name: 'Theme' }).first().getByRole('button', { name: 'Use dark theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('group', { name: 'Theme' }).first().getByRole('button', { name: 'Use system theme' }).click();
    await expect(html).toHaveAttribute('data-theme-choice', 'system');
  });

  test('without a stored choice the theme follows the system', async ({ browser }) => {
    for (const scheme of ['light', 'dark'] as const) {
      const ctx = await browser.newContext({ colorScheme: scheme });
      const page = await ctx.newPage();
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
      await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute('content', scheme === 'light' ? '#ffffff' : '#1b1c23');
      await ctx.close();
    }
  });

  test('skip link targets main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await expect(page.locator('#main')).toHaveCount(1);
  });
});

test.describe('get vekrun', () => {
  test('early access is a plain email link, with no form', async ({ page }) => {
    await page.goto('/download/');
    const section = page.locator('#early-access');
    await expect(section.getByRole('link', { name: 'Email support@vekrunapp.com' })).toHaveAttribute('href', 'mailto:support@vekrunapp.com?subject=Vekrun%20early%20access');
    await expect(page.locator('main')).not.toContainText('manoylo@hey.com');
    await expect(page.locator('form')).toHaveCount(0);
  });

  test('offers early access by invitation and links no installer', async ({ page }) => {
    await page.goto('/download/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Request early access.');
    await expect(page.getByRole('list', { name: 'Availability by platform' }).getByRole('listitem')).toHaveCount(1);
    await expect(page.locator('a[href$=".dmg"], a[href$=".exe"], a[href$=".msi"], a[href$=".AppImage"], a[href$=".deb"]')).toHaveCount(0);
    await expect(page.getByRole('link', { name: /build from source/i })).toHaveCount(0);
  });
});

test.describe('brand', () => {
  test('logo, favicon, touch icon and OG images are published in the charcoal and lime palette', async ({ page }) => {
    for (const asset of ['/favicon.svg', '/apple-touch-icon.png', '/brand/vekrun-mark.svg', '/og/default.png', '/og/pricing.png', '/og/how-it-works.png', '/og/before-and-after.png', '/og/product.png', '/og/teams.png']) {
      expect((await page.request.get(asset)).status(), asset).toBe(200);
    }
    const fav = await (await page.request.get('/favicon.svg')).text();
    expect(fav.toLowerCase()).toContain('#b9f58b');
    expect(fav.toLowerCase()).toContain('#272832');
  });
});

test.describe('retired routes and SEO', () => {
  test('old URLs redirect to their new homes', async ({ page }) => {
    for (const [from, to] of [
      ['/docs/', /\/product\/$/],
      ['/docs/getting-started/installation/', /\/download\/$/],
      ['/docs/settings/data-storage/', /\/privacy\/$/],
      ['/roadmap/', /\/product\/$/],
      ['/features/factory/', /\/ai-factory\/$/],
      ['/features/ai-teams/', /\/how-it-works\/#factory$/],
      ['/features/planning/', /\/how-it-works\/#council$/],
      ['/features/insights/', /\/product\/#board$/],
      ['/features/engineering-memory/', /\/engineering-memory\/$/],
      ['/cloud/', /\/teams\/$/],
      ['/benefits/', /\/before-and-after\/$/],
      ['/open-source/', /\/license\/$/],
    ] as const) {
      await page.goto(from);
      await expect(page, from).toHaveURL(to);
    }
  });

  test('redirect stubs are noindex and expose no old content', async ({ page }) => {
    const html = await (await page.request.get('/roadmap/')).text();
    expect(html).toMatch(/noindex/);
    expect(html.length).toBeLessThan(1500);
  });

  test('unknown routes serve the custom 404', async ({ page }) => {
    const res = await page.goto('/this-does-not-exist/');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('nothing at this address');
    await expect(page.locator('main a[href*="/docs/"]')).toHaveCount(0);
  });

  test('sitemap lists only live pages, and robots points at it', async ({ page }) => {
    const sm = await (await page.request.get('/sitemap-0.xml')).text();
    for (const p of pages) expect(sm, p).toContain(`<loc>https://vekrunapp.com${p}</loc>`);
    expect(sm).not.toMatch(/\/(docs|roadmap|features|cloud|benefits)\//);
    const robots = await (await page.request.get('/robots.txt')).text();
    expect(robots).toContain('Sitemap: https://vekrunapp.com/sitemap-index.xml');
  });
});

test.describe('live share stacks', () => {
  test('shows the previewable stacks as a strip of official logos under the Live Share copy', async ({ page }) => {
    await page.goto('/product/');
    const strip = page.getByLabel('Stacks Live Share previews');
    await expect(strip).toBeVisible();
    const names = strip.locator('ul:not([aria-hidden]) li');
    await expect(names).toHaveCount(24);
    for (const t of ['Rails', 'Django', 'FastAPI', 'Flask', 'Laravel', 'Symfony', 'React', 'Next.js', 'Vue', 'Nuxt', 'SvelteKit', 'Angular', 'NestJS', 'Express', 'Node', 'Python', 'Go', 'Flutter', 'Expo', 'React Native', 'Xcode iOS', 'Android Gradle', 'Tauri', 'Electron']) await expect(names.filter({ has: page.getByText(t, { exact: true }) })).toHaveCount(1);
    await expect(strip.locator('ul:not([aria-hidden]) li svg, ul:not([aria-hidden]) li img')).toHaveCount(await names.count());
  });
});

test.describe('live share page', () => {
  test('sells Live Share with its own story and links in from across the site', async ({ page }) => {
    await page.goto('/live-share/');
    await expect(page).toHaveTitle('Vekrun Live Share — Share, Review and Build Together');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Don’t send screenshots\.\s*Send the app\./);
    await expect(page.locator('main')).toContainText('Web · Mobile · Desktop · Included in Vekrun Free');
    for (const t of ['Point at the problem. Don’t explain it.', 'Feedback doesn’t belong in a backlog. It belongs in the workflow.', 'Transparency without another status meeting.', 'Stop sending a new preview link for every revision.', 'Built for everyone involved in shipping software.', 'Share your application. Not your machine.']) await expect(page.getByRole('heading', { name: t })).toBeVisible();
    for (const t of ['Software agencies', 'Freelancers', 'Designers', 'QA teams', 'Product managers', 'Engineering teams']) await expect(page.locator('#who')).toContainText(t);
    await expect(page.locator('main')).toContainText('Reviewers can’t start engineering work themselves');
    await expect(page.locator('main')).toContainText('It’s for reviewing work in progress, not for running your app in production');
    await expect(page.locator('main')).not.toContainText(/\b(Example|Illustrative|Concept|coming soon)\b/);
    await expect(page.locator('#security a[href="/security/"]')).toBeVisible();
    await expect(page.locator('#security a[href="/privacy/#live-share"]')).toBeVisible();
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(ld).toContain('FAQPage');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/live-share\.png$/);
    await page.goto('/');
    await expect(page.getByRole('link', { name: 'Share what you’re building' })).toHaveAttribute('href', '/live-share/');
    await page.goto('/teams/');
    await expect(page.getByRole('link', { name: 'Real-time application collaboration' })).toHaveAttribute('href', '/live-share/');
    await expect(page.locator('footer').getByRole('link', { name: 'Live Share', exact: true })).toHaveAttribute('href', '/live-share/');
  });

  test('platforms transform, feedback context opens and the loop can be explored', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/live-share/');
    const lp = page.locator('[data-ls-platforms]');
    await lp.getByRole('tab', { name: 'iOS' }).click();
    await expect(lp).toHaveAttribute('data-mode', 'ios');
    await expect(lp).toContainText('iOS Simulator');
    await lp.getByRole('tab', { name: 'iOS' }).press('ArrowRight');
    await expect(lp).toHaveAttribute('data-mode', 'android');
    const la = page.locator('[data-ls-annotate]');
    await la.getByRole('tab', { name: 'Viewport' }).click();
    await expect(la.getByRole('tabpanel')).toContainText('1440 × 900');
    await expect(la).toContainText('$49');
    await expect(la).toContainText('$490');
    await expect(page.locator('main')).toContainText('wherever the shared target provides them');
    const ll = page.locator('[data-ls-loop]');
    await ll.getByRole('tab', { name: /You start the Factory/ }).click();
    await expect(ll.getByRole('tabpanel')).toContainText('Reviewers can’t start work themselves');
    await expect(ll.getByRole('tab')).toHaveCount(8);
    const pl = page.locator('[data-ls-permalink]');
    await pl.getByRole('tab', { name: /Version 2/ }).click();
    await expect(pl).toHaveAttribute('data-v', '1');
    await expect(pl).toContainText('Live Share · acme-portal');
  });

  test('every Live Share demo reaches its final state under reduced motion, and the guest map hides private work', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/live-share/');
    for (const sel of ['[data-ls-hero]', '[data-ls-annotate]', '[data-ls-loop]', '[data-ls-guest]', '[data-ls-permalink]']) await expect(page.locator(sel), sel).toHaveAttribute('data-demo', 'done');
    const gm = page.locator('[data-ls-guest]');
    await expect(gm.getByRole('list', { name: 'Never shown to guests' })).toContainText('Source code');
    await expect(gm).toContainText('Verified');
  });

});

test.describe('engineering memory page', () => {
  test('tells the Engineering Memory story with its SEO, sections and incoming links', async ({ page }) => {
    await page.goto('/engineering-memory/');
    await expect(page).toHaveTitle('Vekrun Engineering Memory — AI That Understands Your Codebase');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /living architecture graphs, local semantic search, Git history/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Your software evolves\.\s*So does its intelligence\./);
    await expect(page.locator('main')).toContainText('Local-first · Semantic search · Evidence-backed knowledge');
    for (const t of ['From the entire architecture to a single function.', 'Find what you mean. Even when you don’t know what it’s called.', 'Know what your change could break before you write it.', 'Never lose the reasoning behind your software.', 'Understand how your software became what it is today.', 'Solve the problem once. Keep the lesson.', 'Better context. Better-informed engineering.', 'From your first commit to millions of lines of code.', 'Every completed Work Item makes the project better understood.', 'One developer’s discovery. Everyone’s advantage.', 'Your knowledge stays yours.']) await expect(page.getByRole('heading', { name: t }), t).toBeVisible();
    await expect(page.locator('#close-title')).toHaveText(/Know your software\.\s*Remember what matters\.\s*Never start from zero again\./);
    await expect(page.locator('main')).not.toContainText(/\b(Example|Illustrative|Concept|coming soon|Planned)\b/);
    await expect(page.locator('#factory a[href="/ai-factory/"]')).toBeVisible();
    for (const h of ['/teams/', '/pricing/']) await expect(page.locator(`#teams a[href="${h}"]`)).toBeVisible();
    await expect(page.locator('#teams')).toContainText('$49 per developer per month');
    await expect(page.locator('#teams').getByRole('link', { name: 'Bring Vekrun to your team' })).toHaveAttribute('href', /^mailto:/);
    for (const h of ['/security/', '/privacy/']) await expect(page.locator(`#privacy a[href="${h}"]`)).toBeVisible();
    await expect(page.locator('.faq-i')).toHaveCount(11);
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(ld).toContain('FAQPage');
    expect(ld).toContain('Vekrun Engineering Memory');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/engineering-memory\.png$/);
    expect((await page.request.get('/og/engineering-memory.png')).status()).toBe(200);
    await page.goto('/');
    await expect(page.locator('#memory').getByRole('link', { name: 'Explore Engineering Memory' })).toHaveAttribute('href', '/engineering-memory/');
    await page.goto('/product/');
    await expect(page.locator('#memory').getByRole('link', { name: 'Explore Engineering Memory' })).toHaveAttribute('href', '/engineering-memory/');
    await expect(page.locator('#architecture a[href="/engineering-memory/#architecture"]')).toHaveCount(1);
    await page.goto('/teams/');
    await expect(page.locator('#shared-memory a[href="/engineering-memory/"]')).toHaveCount(1);
    await expect(page.locator('footer').getByRole('link', { name: 'Engineering Memory', exact: true })).toHaveAttribute('href', '/engineering-memory/');
  });

  test('the architecture zooms level by level, by tab, keyboard and the next part', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    const az = page.locator('[data-arch-zoom]');
    await az.getByRole('tab', { name: /Domain/ }).click();
    await expect(az).toHaveAttribute('data-l', '1');
    await expect(az.getByRole('tab', { name: /Domain/ })).toHaveAttribute('aria-selected', 'true');
    await az.getByRole('tab', { name: /Domain/ }).press('ArrowRight');
    await expect(az).toHaveAttribute('data-l', '2');
    await az.getByRole('tab', { name: /Module/ }).press('End');
    await expect(az).toHaveAttribute('data-l', '4');
    await expect(az.getByRole('tabpanel')).toContainText('claim!');
    await az.getByRole('tab', { name: /Repository/ }).click();
    await expect(az).toHaveAttribute('data-l', '0');
    await az.locator('.az-svg .is-next').click();
    await expect(az).toHaveAttribute('data-l', '1');
  });

  test('the deepest zoom level renders readable text, never squeezed glyphs or the file label', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    const az = page.locator('[data-arch-zoom]');
    // Chrome squeezes glyphs drawn at sub-pixel font sizes, so no zoom label may use one.
    const sizes = await az.locator('.az-svg text').evaluateAll((ts) => ts.map((t) => Number(t.getAttribute('font-size'))));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(10);
    await az.getByRole('tab', { name: /Symbol/ }).click();
    await expect(az).toHaveAttribute('data-l', '4');
    // A monospace line is about 0.6em per character: squeezed glyphs make it far narrower.
    const line = await az.locator('.az-code text').first().evaluate((t) => { const r = t.getBoundingClientRect(); return { w: r.width, h: r.height, n: t.textContent!.length }; });
    expect(line.w / line.n).toBeGreaterThan(line.h * 0.4);
    await expect(az.locator('[data-p="idem"] .az-l')).toHaveCSS('opacity', '0');
  });

  test('perspectives relight one architecture without moving it; incidents come from a connected monitoring tool', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    const pv = page.locator('[data-perspectives]');
    await expect(pv.getByRole('tab')).toHaveCount(6);
    const node = pv.locator('.tg-d [data-n="billing"]');
    const before = await node.getAttribute('transform');
    await pv.getByRole('tab', { name: 'PR Review' }).click();
    await expect(pv).toHaveAttribute('data-view', 'pr');
    await expect(pv.getByRole('tabpanel')).toContainText('#391');
    await expect(node).toHaveClass(/is-changed/);
    await expect(node).toHaveAttribute('transform', before!);
    await pv.getByRole('tab', { name: 'Incident' }).click();
    await expect(pv.getByRole('tabpanel')).toContainText('connected monitoring tool');
    await expect(pv.locator('[title="Sentry"]')).toHaveCount(1);
    await pv.getByRole('tab', { name: 'Incident' }).press('Home');
    await expect(pv).toHaveAttribute('data-view', 'explore');
  });

  test('search answers each question by meaning with source-linked records, offline', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    const ss = page.locator('[data-search]');
    await ss.getByRole('tab', { name: 'How do we prevent duplicate payments?' }).click();
    const panel = ss.getByRole('tabpanel');
    await expect(panel).toContainText('no matches');
    await expect(panel).toContainText('IdempotencyKey.claim!');
    await panel.getByRole('button', { name: /Webhooks charged twice/ }).click();
    await expect(panel.getByRole('button', { name: /Webhooks charged twice/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.locator('[data-src]:visible')).toContainText('Repair: a unique key per event');
    await ss.getByRole('tab', { name: 'Why did we change checkout?' }).click();
    await expect(ss.getByRole('tabpanel')).toContainText('ADR-012');
    await expect(ss).toContainText('works offline');
    await expect(ss).toContainText('no external embedding service');
  });

  test('change impact lists what a change could reach and how sure each relationship is', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    const ip = page.locator('[data-impact]');
    for (const r of ['Confirmed in source', 'Framework convention', 'Inferred', 'Possible unresolved caller']) await expect(ip.getByRole('list', { name: 'How sure each relationship is' })).toContainText(r);
    const count = Number(await ip.locator('[data-count]').textContent());
    expect(count).toBeGreaterThan(1);
    await ip.getByRole('tab', { name: 'Change authentication' }).click();
    await expect(ip).toHaveAttribute('data-start', 'auth');
    const items = ip.getByRole('list', { name: 'Affected parts' }).getByRole('button');
    await expect(items).toHaveCount(Number(await ip.locator('[data-count]').textContent()));
    await items.last().click();
    await expect(items.last()).toHaveAttribute('aria-pressed', 'true');
    await expect(ip.locator('[data-why-t]')).toHaveText((await items.last().locator('b').textContent())!);
    await expect(ip).toContainText('Possible unresolved callers are shown, not hidden');
  });

  test('the Time Machine moves between revisions, and freshness and learning show their trust states', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    const tm = page.locator('#time-machine [data-time-machine]');
    const range = tm.locator('[data-tm-range]');
    const latest = await tm.locator('[data-tm-t]').textContent();
    await range.fill('0');
    await expect(tm).toHaveAttribute('data-rev', '0');
    await expect(tm.locator('[data-tm-t]')).not.toHaveText(latest!);
    const fr = page.locator('[data-fresh]');
    await fr.getByRole('tab', { name: 'Code changed' }).click();
    await expect(fr).toHaveAttribute('data-state', 'changed');
    await expect(fr.locator('[data-b="changed"]')).toBeVisible();
    await expect(fr.locator('[data-note="changed"]')).toContainText('isn’t used as current knowledge until it’s checked again');
    await fr.getByRole('tab', { name: 'New evidence' }).click();
    await expect(fr.locator('.fr-rec.is-new')).toBeVisible();
    await expect(fr.locator('[data-b="evidence"]')).toContainText('Superseded');
    const vl = page.locator('[data-learning]');
    for (const t of ['Verified learning', 'Approved by you', 'Observed hypothesis', 'Agent claim']) await expect(vl).toContainText(t);
    await expect(vl).toContainText('Implement subscription renewal retries.');
    await expect(vl).toContainText('failed before, passed after');
    await expect(page.locator('#verified-learning')).toContainText('other learning is verified through independent checks and acceptance evidence');
    await expect(page.locator('#time-machine')).toContainText('Where a revision has a recorded decision, Work Item or Proof Pack');
  });

  test('the Factory loop can be walked stage by stage, and performance figures carry their source', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    const ml = page.locator('[data-mem-loop]');
    await expect(ml.getByRole('tab')).toHaveCount(5);
    await ml.getByRole('tab', { name: 'Factory execution' }).click();
    await expect(ml.getByRole('tabpanel')).toContainText('WI-214');
    await ml.getByRole('tab', { name: 'Factory execution' }).press('ArrowRight');
    await expect(ml.getByRole('tab', { name: 'Independent verification' })).toHaveAttribute('aria-selected', 'true');
    const sb = page.locator('[data-bench]');
    await expect(sb).toContainText('18–34 s');
    await expect(sb).toContainText('16–29 s');
    await expect(sb).toContainText('Vekrun 0.7.2');
    await expect(sb).toContainText('Development measurements on a VS Code-sized repository, from the Vekrun 0.7.0 and 0.7.2 release notes');
    const langs = sb.locator('[data-marquee] ul:not([aria-hidden]) li');
    await expect(langs).toHaveCount(21);
    for (const l of ['Rust', 'TypeScript', 'TSX', 'JavaScript', 'Ruby', 'ERB', 'Python', 'Starlark', 'Go', 'Java', 'Kotlin', 'PHP', 'C#', 'Swift', 'C', 'C++', 'HTML', 'CSS', 'SCSS', 'Vue', 'Svelte']) await expect(langs.filter({ hasText: new RegExp(`^${l.replace(/[+#]/g, '\\$&')}$`) }), l).toHaveCount(1);
    for (const l of ['Dart', 'Elixir']) await expect(sb).not.toContainText(l);
    await expect(langs.locator('[title="C#"] img, [title="Java"] img')).toHaveCount(2);
    await expect(sb.locator('.sb-depth')).toContainText('HTML, CSS and SCSS');
    await expect(sb.locator('.sb-depth')).toContainText('Vue and Svelte');
    await expect(page.locator('.faq')).toContainText('For HTML, CSS and SCSS it maps the structure');
    // After bars show the documented upper bound or a marker, never an invented time.
    await expect(sb.locator('.sb-fill.is-bound')).toHaveCount(1);
    expect(await sb.locator('.sb-fill.is-bound').getAttribute('style')).toContain(`--to:${(1 / 34) * 100}%`);
    await expect(sb.locator('.sb-mark')).toHaveCount(1);
    await expect(page.locator('[data-sources]')).toContainText('Read-only');
    await expect(page.locator('[data-sources] [title="Obsidian"]')).toHaveCount(1);
  });

  test('every demo settles on its final state under reduced motion and reads without JavaScript', async ({ page, browser }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/engineering-memory/');
    for (const sel of ['[data-em-hero]', '[data-arch-zoom]', '[data-perspectives]', '[data-search]', '[data-impact]', '[data-learning]', '[data-fresh]', '[data-context]', '[data-mem-loop]', '#time-machine [data-time-machine]']) {
      await page.locator(sel).scrollIntoViewIfNeeded();
      await expect(page.locator(sel), sel).toHaveAttribute('data-demo', 'done');
    }
    await expect(page.locator('[data-em-hero]')).toHaveAttribute('data-step', '4');
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto('/engineering-memory/');
    await expect(p.locator('[data-em-hero] .eh-fac')).toBeVisible();
    await expect(p.locator('[data-search]')).toContainText('JobDispatcher');
    await expect(p.locator('[data-context] .ce-out')).toContainText('WI-142 Idempotent webhooks');
    await expect(p.locator('[data-fresh]')).toContainText('supersedes the record above');
    await expect(p.locator('[data-bench] .sb-fill.is-after').first()).toBeVisible();
    await ctx.close();
  });

  test('a visitor’s choice pauses the perspectives tour', async ({ page }) => {
    await page.goto('/engineering-memory/');
    const pv = page.locator('[data-perspectives]');
    await pv.scrollIntoViewIfNeeded();
    await expect(pv).toHaveAttribute('data-demo', 'playing');
    await pv.getByRole('tab', { name: 'Compare' }).click();
    await expect(pv).toHaveAttribute('data-demo', 'paused');
    await page.waitForTimeout(4000);
    await expect(pv).toHaveAttribute('data-view', 'compare');
  });
});

test.describe('ai factory page', () => {
  test('tells the AI Factory story with its SEO, sections and incoming links', async ({ page }) => {
    await page.goto('/ai-factory/');
    await expect(page).toHaveTitle('Vekrun AI Factory — Outcome-Driven AI Software Engineering');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Turn engineering requests into verified software/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Give it an outcome\.\s*Get engineering, not just code\./);
    await expect(page.locator('main')).toContainText('Your models · Your infrastructure · Your engineering standards');
    await expect(page.locator('main')).toContainText('You define the outcome. Vekrun coordinates the engineering. You review the evidence.');
    for (const t of ['Work comes from everywhere. It moves forward here.', 'Not every task needs an engineering committee.', 'Let different minds challenge the same problem.', 'More work moving forward. Less work managing it.', 'See the big picture. Inspect every detail.', 'Give agents room to work. Keep your workspace yours.', 'An agent saying it’s done is where verification begins.', 'Life interrupts. Your engineering work doesn’t have to start over.', 'Choose the intelligence. Vekrun handles the coordination.', 'Verified software. Ready for your review.', 'Engineering that compounds.']) await expect(page.getByRole('heading', { name: t }), t).toBeVisible();
    await expect(page.locator('#close-title')).toHaveText(/Stop coordinating agents\.\s*Start directing engineering\.\s*Ship with evidence\./);
    await expect(page.locator('main')).not.toContainText(/\b(Example|Illustrative|Concept|coming soon|Planned)\b/);
    await expect(page.locator('main')).not.toContainText(/Context Compiler|per agent|per-agent price|Factory subscription costs/i);
    await expect(page.getByRole('link', { name: 'Explore the AI Factory' })).toHaveAttribute('href', '#map');
    for (const [id, h] of [['intake', '/integrations/'], ['intake', '/live-share/'], ['council', '/competitive-engineering/'], ['isolation', '/security/'], ['isolation', '/integrations/'], ['delivery', '/pr-guardian/'], ['delivery', '/product/#deploy'], ['memory', '/engineering-memory/'], ['memory', '/teams/']]) await expect(page.locator(`#${id} a[href="${h}"]`).first(), `${id} → ${h}`).toBeVisible();
    await expect(page.locator('main a[href="/product/#guardian"]')).toHaveCount(0);
    await expect(page.locator('#memory').getByRole('link', { name: 'Explore Engineering Memory' })).toHaveAttribute('href', '/engineering-memory/');
    await expect(page.locator('.faq-i')).toHaveCount(13);
    const merge = page.locator('.faq-i', { hasText: 'Does Vekrun automatically merge or deploy software?' });
    await expect(merge).toContainText('PR Guardian can merge automatically when you’ve explicitly authorized it');
    await expect(merge).toContainText('Merging a pull request never approves a deployment.');
    await expect(page.locator('.close')).toContainText('Included in Vekrun Free');
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    expect(ld).toContain('FAQPage');
    expect(ld).toContain('"WebPage"');
    expect(ld).toContain('Vekrun AI Factory');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/ai-factory\.png$/);
    expect((await page.request.get('/og/ai-factory.png')).status()).toBe(200);
    expect(await (await page.request.get('/sitemap-0.xml')).text()).toContain('https://vekrunapp.com/ai-factory/');
    await page.goto('/');
    await expect(page.locator('#direct').getByRole('link', { name: 'Explore the AI Factory' })).toHaveAttribute('href', '/ai-factory/');
    await page.goto('/product/');
    await expect(page.locator('#factory-map a[href="/ai-factory/"]')).toHaveCount(1);
    // Product's Factory demos tell the same run.
    await expect(page.locator('main')).not.toContainText('Invoices migration');
    await expect(page.locator('[data-factory-map] [data-node="wi2"]')).toContainText('Database migration');
    await expect(page.locator('[data-factory-map]')).toContainText('13 tests, 1 added by the repair');
    await expect(page.locator('[data-git] .gd-wi')).toHaveText([/WI-1 Billing API/, /WI-2 Database migration/, /WI-3 Team settings UI\s*after WI-1 and WI-2/, /WI-4 Seat permissions/]);
    await expect(page.locator('[data-git]')).toContainText('#512 Team billing');
    await expect(page.locator('[data-spend]')).toContainText('WI-1 Billing API');
    await expect(page.locator('[data-spend] [data-entry]', { hasText: 'WI-2 Database migration' })).toContainText('Codex');
    for (const a of ['#factory-map', '#adaptive-planning', '#council', '#verification']) await expect(page.locator(a), a).toHaveCount(1);
    await page.goto('/live-share/');
    await expect(page.locator('#feedback-loop a[href="/ai-factory/"]')).toHaveCount(1);
    await page.goto('/teams/');
    await expect(page.locator('#platform a[href="/ai-factory/"]')).toHaveCount(1);
    await expect(page.locator('footer').getByRole('link', { name: 'AI Factory', exact: true })).toHaveAttribute('href', '/ai-factory/');
  });

  test('every demo reaches its final state under reduced motion, and the hero holds working software, the PR and the Proof Pack', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-factory/');
    for (const sel of ['[data-fx-hero]', '[data-factory-run]', '[data-verify-loop]', '[data-resume-film]', '[data-delivery]', '[data-isolation]']) await expect(page.locator(sel), sel).toHaveAttribute('data-demo', 'done');
    const h = page.locator('[data-fx-hero]');
    await expect(h).toHaveAttribute('data-phase', 'done');
    for (const t of ['Seat limit reached', 'Pull request #512', '6 of 6 criteria verified']) await expect(h, t).toContainText(t);
    await expect(page.locator('[data-verify-loop] [data-verdict]')).toHaveText('Outcome verified · 6 of 6');
  });

  test('the hero plays once and holds its final state', async ({ page }) => {
    await page.clock.install();
    await page.goto('/ai-factory/');
    const h = page.locator('[data-fx-hero]');
    await h.scrollIntoViewIfNeeded();
    await expect(h).toHaveAttribute('data-demo', 'playing');
    await expect(h).toHaveAttribute('data-phase', 'ask');
    for (let i = 0; i < 80 && (await h.getAttribute('data-demo')) !== 'done'; i++) await page.clock.runFor(500);
    await expect(h).toHaveAttribute('data-phase', 'done');
    await page.clock.runFor(20_000);
    await expect(h).toHaveAttribute('data-demo', 'done');
    await expect(h).toContainText('Seat limit reached');
    expect(await h.evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && a.playState === 'running').length)).toBe(0);
  });

  test('the Coordinator adapts the path to the request', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-factory/');
    const ap = page.locator('[data-adaptive]');
    const path = ap.locator('.ap-path');
    const before = await path.boundingBox();
    const shown = () => ap.locator('.ap-s:not(.is-skip)').count();
    await ap.getByRole('tab', { name: 'Simple fix' }).click();
    await expect(ap).toHaveAttribute('data-path', 'simple');
    const simple = await shown();
    await ap.getByRole('tab', { name: 'Simple fix' }).press('ArrowRight');
    await expect(ap).toHaveAttribute('data-path', 'feature');
    const feature = await shown();
    await ap.getByRole('tab', { name: 'Feature' }).press('ArrowRight');
    await expect(ap).toHaveAttribute('data-path', 'complex');
    const complex = await shown();
    expect(simple).toBeLessThan(feature);
    expect(feature).toBeLessThan(complex);
    await expect(ap).toContainText('Council deliberation');
    expect((await path.boundingBox())!.height).toBeCloseTo(before!.height, 0);
  });

  test('the Factory Map steps through dependencies, parallel work, failure and repair, and inspects any stage', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-factory/');
    const fr = page.locator('[data-factory-run]');
    const node = (id: string) => fr.locator(`[data-node="${id}"]`);
    const stage = fr.locator('[data-stage]');
    await expect(stage).toHaveText('Stage 15 of 15');
    const box = await fr.boundingBox();
    const back = fr.getByRole('button', { name: 'Previous stage' });
    const next = fr.getByRole('button', { name: 'Next stage' });
    const shown = (id: string) => fr.locator(`[data-insp="${id}"] .fr-v:not(.is-off)`);
    for (let i = 0; i < 11; i++) await back.click();
    await expect(stage).toHaveText('Stage 4 of 15');
    for (const id of ['wi1', 'wi2', 'wi4']) await expect(node(id), id).toHaveAttribute('data-s', 'run');
    await expect(node('wi3')).toHaveAttribute('data-s', 'wait');
    // The inspector shows the plan and progress, never results that haven't happened.
    await node('wi1').click();
    await expect(shown('wi1')).toContainText(['Subscriptions, seats and plan changes behind one API.', 'Vekrun agent', 'Unit and request tests for subscriptions and seats', 'Building in its own VM…', 'Reported when it finishes', 'Listed when the work is collected']);
    await expect(fr.locator('[data-insp="wi1"]').getByText('31 tests passing')).toBeHidden();
    await expect(fr.locator('[data-insp="wi1"] code').first()).toBeHidden();
    await expect(shown('repair')).not.toContainText(['Seat count locked in the invite, with a 20-invite test']);
    await expect(shown('verify')).toContainText(['Not checked']);
    await expect(shown('deliver')).toContainText(['Opened once the outcome is verified']);
    await next.click();
    await expect(node('wi2')).toHaveAttribute('data-s', 'done');
    await expect(shown('wi2')).toContainText(['Done · commit collected', 'Rollback rehearsed on a copy']);
    await expect(fr.locator('[data-insp="wi2"] code').first()).toBeAttached();
    await expect(node('wi3'), 'still waits for the Billing API').toHaveAttribute('data-s', 'wait');
    await next.click(); await next.click();
    await expect(node('wi1')).toHaveAttribute('data-s', 'done');
    await expect(node('wi3')).toHaveAttribute('data-s', 'run');
    for (let i = 0; i < 3; i++) await next.click();
    await expect(stage).toHaveText('Stage 10 of 15');
    await expect(node('verify')).toHaveAttribute('data-s', 'fail');
    await expect(fr.locator('[data-count="crit"]')).toHaveText('5');
    await next.click();
    await expect(node('repair')).toHaveAttribute('data-s', 'run');
    await expect(node('wi4')).toHaveAttribute('data-s', 'run');
    await expect(node('wi1'), 'only the responsible work goes back').toHaveAttribute('data-s', 'done');
    await expect(shown('verify')).toContainText(['5 of 6: concurrent invites exceeded the seat limit']);
    await expect(shown('verify')).not.toContainText([/6 of 6/]);
    await expect(shown('repair')).toContainText(['Seat permissions only; the rest stays as it was', 'Reported after the repair']);
    // The repair is a new revision: earlier results don't count until it's checked.
    await next.click();
    await expect(stage).toHaveText('Stage 12 of 15');
    await expect(node('verify')).toHaveAttribute('data-s', 'wait');
    await expect(node('integrate')).toContainText('a41c9e2');
    await expect(fr.locator('[data-count="crit"]')).toHaveText('0');
    await expect(fr.locator('[data-say]')).toContainText('Results from c58e1b4 belong to that revision');
    await expect(shown('verify')).toContainText(['a41c9e2, after the repair', 'Results from c58e1b4 don’t count for a41c9e2']);
    await expect(node('deliver')).not.toHaveAttribute('data-s', 'done');
    await next.click();
    await expect(node('verify')).toHaveAttribute('data-s', 'run');
    await next.click();
    await expect(node('verify')).toHaveAttribute('data-s', 'done');
    await expect(fr.locator('[data-count="crit"]')).toHaveText('6');
    await expect(node('deliver')).not.toHaveAttribute('data-s', 'done');
    await next.click();
    await expect(stage).toHaveText('Stage 15 of 15');
    await expect(node('deliver')).toHaveAttribute('data-s', 'done');
    await expect(shown('deliver')).toContainText(['#512 on GitHub, from acme/portal', 'Proof Pack on revision a41c9e2']);
    await node('wi3').click();
    await expect(node('wi3')).toHaveAttribute('aria-pressed', 'true');
    const card = fr.locator('[data-insp="wi3"]');
    await expect(card).toBeVisible();
    await expect(card).toContainText('Billing API and Database migration');
    await expect(fr.locator('[data-insp="outcome"]')).toBeHidden();
    expect((await fr.boundingBox())!.height, 'inspecting never shifts the layout').toBeCloseTo(box!.height, 0);
    expect((await fr.boundingBox())!.height, 'every stage keeps the same height').toBeCloseTo(box!.height, 0);
    await fr.getByRole('button', { name: 'Replay' }).click();
    await expect(fr).toHaveAttribute('data-demo', 'done');
    await expect(stage).toHaveText('Stage 15 of 15');
    await back.click();
    await expect(stage, 'Back works straight after Replay').toHaveText('Stage 14 of 15');
  });

  test('the Factory Map steps correctly after replay, while paused and when resumed from a chosen stage', async ({ page }) => {
    await page.clock.install();
    await page.goto('/ai-factory/');
    const fr = page.locator('[data-factory-run]');
    const stage = fr.locator('[data-stage]');
    const num = async () => Number((await stage.textContent())!.match(/Stage (\d+)/)![1]);
    await fr.scrollIntoViewIfNeeded();
    await expect(fr).toHaveAttribute('data-demo', 'playing');
    await page.clock.runFor(5_000);
    const reached = await num();
    expect(reached).toBeGreaterThanOrEqual(3);
    await fr.getByRole('button', { name: 'Replay' }).click();
    await expect(stage, 'Replay starts again from the beginning').toHaveText('Stage 0 of 15');
    await page.clock.runFor(2_000);
    const n = await num();
    expect(n).toBeGreaterThanOrEqual(1);
    expect(n).toBeLessThan(reached);
    await fr.getByRole('button', { name: 'Next stage' }).click();
    await expect(fr, 'stepping pauses the film').toHaveAttribute('data-demo', 'paused');
    await expect(stage, 'Next goes one stage on from where the replay was, not from the old run').toHaveText(`Stage ${n + 1} of 15`);
    await fr.getByRole('button', { name: 'Previous stage' }).click();
    await fr.getByRole('button', { name: 'Previous stage' }).click();
    await expect(stage).toHaveText(`Stage ${n - 1 || 1} of 15`);
    await page.clock.runFor(5_000);
    await expect(stage, 'a paused film holds its stage').toHaveText(`Stage ${n - 1 || 1} of 15`);
    for (let i = 0; i < 4; i++) await fr.getByRole('button', { name: 'Next stage' }).click();
    const chosen = await num();
    await fr.getByRole('button', { name: 'Pause or play the demonstration' }).click();
    await expect(fr).toHaveAttribute('data-demo', 'playing');
    // The next beat is at least 1.1 s after the chosen one.
    await page.clock.runFor(1_250);
    expect(await num(), 'playing resumes from the chosen stage').toBe(chosen + 1);
    for (let i = 0; i < 80 && (await fr.getAttribute('data-demo')) !== 'done'; i++) await page.clock.runFor(500);
    await expect(stage).toHaveText('Stage 15 of 15');
    await fr.getByRole('button', { name: 'Previous stage' }).click();
    await expect(stage).toHaveText('Stage 14 of 15');
  });

  test('a repair is a new revision: earlier results wait until the repaired revision is checked', async ({ page }) => {
    await page.clock.install();
    await page.goto('/ai-factory/');
    const vl = page.locator('[data-verify-loop]');
    await vl.scrollIntoViewIfNeeded();
    await expect(vl).toHaveAttribute('data-demo', 'playing');
    for (let i = 0; i < 60 && (await vl.getAttribute('data-phase')) !== 'revision'; i++) await page.clock.runFor(250);
    await expect(vl.locator('[data-verdict]')).toHaveText('New revision a41c9e2 · not verified');
    await expect(vl.locator('[data-c="invoices"] [data-cs]')).toHaveText('On c58e1b4');
    await expect(vl.locator('[data-c="invoices"] [data-ev]')).toHaveText('Checked on c58e1b4, before the repair');
    await page.clock.runFor(1_600);
    await expect(vl.locator('[data-verdict]')).toHaveText('Checking a41c9e2…');
    await expect(vl.locator('[data-c="seat"]')).toHaveAttribute('data-s', 'run');
    for (let i = 0; i < 40 && (await vl.locator('[data-verdict]').textContent()) !== 'Outcome verified · 6 of 6'; i++) await page.clock.runFor(250);
    await expect(vl.locator('[data-verdict]')).toHaveText('Outcome verified · 6 of 6');
    await expect(vl.locator('[data-c="invoices"] [data-cs]')).toHaveText('Verified');
    const h = page.locator('[data-fx-hero]');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('[data-fx-hero] [data-demo-replay]').click();
    for (let i = 0; i < 120 && !(await h.locator('[data-verdict]').textContent())!.startsWith('Checking revision'); i++) await page.clock.runFor(250);
    await expect(h.locator('[data-verdict]')).toHaveText('Checking revision a41c9e2…');
    await expect(h.locator('.fh-r').first(), 'results wait for the re-check').toHaveClass(/is-hidden/);
  });

  test('intake, perspectives and verdicts switch by tab and keyboard without changing height', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-factory/');
    const ih = page.locator('[data-intake]');
    await ih.getByRole('tab', { name: 'Live Share feedback' }).click();
    await expect(ih.locator('[data-src="liveshare"]')).toBeVisible();
    await expect(ih).toContainText('Only a developer starts work');
    await expect(ih).toContainText('acme/portal');
    for (const t of ['skill', 'reference', 'attach']) await expect(ih.getByText(t, { exact: true }).first(), t).toBeVisible();
    await expect(ih.getByRole('button', { name: /Start/ }).or(ih.getByText('Start', { exact: true })).first()).toBeVisible();
    const fv = page.locator('[data-factory-views]');
    const h = (await fv.boundingBox())!.height;
    for (const v of ['Workspace', 'Timeline', 'Conversation', 'Map']) {
      await fv.getByRole('tab', { name: v }).click();
      await expect(fv.getByRole('tab', { name: v })).toHaveAttribute('aria-selected', 'true');
      await expect(fv.getByRole('tabpanel', { name: v })).toBeVisible();
      expect((await fv.boundingBox())!.height, v).toBeCloseTo(h, 0);
    }
    await fv.getByRole('tab', { name: 'Map' }).press('ArrowRight');
    await expect(fv.getByRole('tab', { name: 'Workspace' })).toBeFocused();
    await expect(page.locator('#perspectives img[src*="project-delivery"]')).toHaveCount(1);
    const vl = page.locator('[data-verify-loop]');
    const verdict = vl.locator('[data-verdict]');
    await vl.getByRole('tab', { name: 'Tests passed' }).click();
    await expect(verdict).toContainText('outcome not verified');
    await vl.getByRole('tab', { name: 'Not verified' }).click();
    await expect(verdict).toHaveText('Not verified · 5 of 6');
    await vl.getByRole('tab', { name: 'Blocked' }).click();
    await expect(vl).toContainText('never as evidence');
    await vl.getByRole('tab', { name: 'Outcome verified' }).click();
    await expect(verdict).toHaveText('Outcome verified · 6 of 6');
  });

  test('resume, delivery, models and spending keep their promises', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-factory/');
    const rf = page.locator('[data-resume-film]');
    for (const t of ['Existing plan', 'Compatible environment', 'Collected commits', 'Applicable baseline results', 'Continues from the stopped step.']) await expect(rf, t).toContainText(t);
    await expect(page.locator('#resume')).not.toContainText(/(keeps? running|continues|carries on) (while|when) (your Mac|it’s|it is) (is )?(off|powered off|shut down)/i);
    await expect(rf).toContainText('Nothing runs while it’s off.');
    const df = page.locator('[data-delivery]');
    for (const t of ['All 6 criteria verified', 'Evidence matches the branch head', 'Your review and approval', 'GitHub Actions passed', 'Merging the pull request doesn’t grant it']) await expect(df, t).toContainText(t);
    await expect(df.locator('[data-card="guardian"]')).toContainText('GitHub');
    await expect(df.locator('[data-card="guardian"]')).not.toContainText('GitLab');
    await expect(page.locator('#models [data-model-roles], #models').first()).toContainText('We use those coding agents. We coordinate the engineering around them.');
    await expect(page.locator('#spending')).toBeVisible();
    const perf = page.locator('#performance');
    for (const t of ['36–44 seconds', '88–107 s', 'No verification check was removed', 'Which stages overlap, not how long each takes']) await expect(perf, t).toContainText(t);
  });

  test('demos pause off screen, in hidden tabs and on request', async ({ page }) => {
    await page.goto('/ai-factory/');
    const fr = page.locator('[data-factory-run]');
    await expect(fr).not.toHaveAttribute('data-demo', 'playing');
    await fr.scrollIntoViewIfNeeded();
    await expect(fr).toHaveAttribute('data-demo', 'playing');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    await expect(fr).not.toHaveAttribute('data-demo', 'playing');
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
    await expect(fr).toHaveAttribute('data-demo', 'playing');
    await fr.getByRole('button', { name: 'Pause or play the demonstration' }).click();
    await expect(fr).toHaveAttribute('data-demo', 'paused');
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(fr).not.toHaveAttribute('data-demo', 'playing');
    await page.locator('#delivery').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-delivery]')).toHaveAttribute('data-demo', 'playing');
    await page.locator('footer').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-delivery]')).not.toHaveAttribute('data-demo', 'playing');
  });

  test('without JavaScript every section still shows its finished state', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/ai-factory/');
    await expect(page.locator('[data-fx-hero]')).toContainText('6 of 6 criteria verified');
    await expect(page.locator('[data-factory-run] [data-stage]')).toHaveText('Stage 15 of 15');
    await expect(page.locator('[data-verify-loop] [data-verdict]')).toHaveText('Outcome verified · 6 of 6');
    await expect(page.locator('[data-resume-film]')).toContainText('Continues from the stopped step.');
    await ctx.close();
  });

  test('on a phone the hero, the map and the delivery stay inside the screen', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/ai-factory/');
    await noOverflow(page);
    for (const sel of ['[data-fx-hero]', '[data-factory-run]', '[data-intake]', '[data-delivery]', '[data-verify-loop]']) {
      const b = (await page.locator(sel).boundingBox())!;
      expect(b.x, sel).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width, sel).toBeLessThanOrEqual(391);
    }
    const nodes = page.locator('[data-factory-run] [data-node]');
    for (let i = 0; i < await nodes.count(); i++) expect(await nodes.nth(i).evaluate((e) => e.scrollWidth <= e.clientWidth + 1), `node ${i} fits`).toBe(true);
    await ctx.close();
  });

  test('on a laptop the hero film starts within the first screen and fits on one', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/ai-factory/');
    const b = (await page.locator('[data-fx-hero]').boundingBox())!;
    expect(b.y, 'the film starts about halfway down a 1440×900 screen').toBeLessThanOrEqual(500);
    expect(await page.locator('h1').evaluate((h) => Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight))), 'a two-line headline').toBe(2);
    const film = (await page.locator('[data-fx-hero] .pk-stage').first().boundingBox())!;
    expect(film.height, 'the whole film fits on a laptop screen').toBeLessThanOrEqual(900 - 64);
  });
});

test.describe('connected teams network on phones', () => {
  test('every machine name stays readable inside its card', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'phones only');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const url of ['/teams/', '/product/']) {
      await page.goto(url);
      const names = page.locator('[data-orgnet] .on-who');
      expect(await names.count(), url).toBeGreaterThan(0);
      const clipped = await names.evaluateAll((els) => els.filter((e) => { const card = e.closest('.on-dev')!.getBoundingClientRect(); const r = e.getBoundingClientRect(); return e.scrollWidth > e.clientWidth + 1 || r.right > card.right + 0.5; }).map((e) => e.textContent));
      expect(clipped, url).toEqual([]);
    }
  });
});

test.describe('home stacks', () => {
  test('shows the stack strip right under the hero app window', async ({ page }) => {
    await page.goto('/');
    const strip = page.getByLabel('Stacks Vekrun works with');
    await expect(strip).toBeVisible();
    await expect(strip.locator('ul:not([aria-hidden]) li')).toHaveCount(24);
    const heroBottom = await page.locator('.home-hero').first().evaluate((el) => el.getBoundingClientRect().bottom + window.scrollY);
    const stripTop = await strip.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
    expect(stripTop).toBeLessThan(heroBottom + 1);
    expect(stripTop).toBeLessThan(await page.locator('#outcomes').evaluate((el) => el.getBoundingClientRect().top + window.scrollY));
  });
});

test.describe('integrations stacks', () => {
  test('shows every stack and platform in the moving strip, with no static chips', async ({ page }) => {
    await page.goto('/integrations/');
    const strip = page.getByLabel('Stacks Vekrun coordinates');
    await expect(strip).toBeVisible();
    const items = strip.locator('ul:not([aria-hidden]) li');
    await expect(items).toHaveCount(29);
    for (const t of ['Shopify', 'Supabase', 'Firebase', 'Swift', 'Kotlin', 'Rails', 'Expo', 'Tauri']) await expect(items.filter({ has: page.getByText(t, { exact: true }) })).toHaveCount(1);
    await expect(page.getByRole('list', { name: 'Platforms' })).toHaveCount(0);
  });
});

test.describe('competitive engineering page', () => {
  const url = '/competitive-engineering/';
  const reduced = async (page: Page) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
  };

  test('tells the Competitive Engineering story with its SEO, sections and FAQ', async ({ page }) => {
    await page.goto(url);
    await expect(page).toHaveTitle('Vekrun Competitive Engineering — Build, Verify and Compare AI Implementations');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Build multiple engineering approaches from the same Git revision, independently verify each implementation, measure performance and compare the evidence with Vekrun.');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/One problem\. Multiple solutions\.\s*Let the evidence decide\./);
    await expect(page.locator('.ce-hero')).toContainText('Same starting point · Same requirements · Independent evidence');
    await expect(page.locator('.ce-hero').getByRole('link', { name: 'See approaches compete' })).toHaveAttribute('href', '#compete-film');
    for (const id of ['compete-film', 'problem', 'fair', 'approaches', 'execution', 'correctness', 'scorecard', 'simulation', 'priorities', 'no-winner', 'revision', 'spending', 'memory', 'use-cases']) await expect(page.locator(`#${id}`), id).toHaveCount(1);
    await expect(page.locator('.faq-i')).toHaveCount(15);
    await expect(page.locator('#close-title')).toHaveText(/Build alternatives\.\s*Measure the trade-offs\.\s*Choose with evidence\./);
    await expect(page.locator('.close')).toContainText('Included in Vekrun Free');
    await expect(page.locator('.close').getByRole('link', { name: 'Explore the AI Factory' })).toHaveAttribute('href', '/ai-factory/');
    await expect(page.locator('main')).not.toContainText(/\b(Example|Illustrative|Concept)\b|engineers?\b/);
    await expect(page.locator('.ce-chain a[href="/pr-guardian/"]')).toBeVisible();
    await expect(page.locator('#execution a[href="/ai-factory/"]')).toBeVisible();
    for (const h of ['/engineering-memory/', '/ai-factory/#delivery']) await expect(page.locator(`#memory a[href="${h}"]`)).toBeVisible();
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    for (const k of ['"WebPage"', 'FAQPage', 'Vekrun Competitive Engineering', 'Does choosing an approach automatically merge the code?']) expect(ld).toContain(k);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/competitive-engineering\.png$/);
    expect((await page.request.get('/og/competitive-engineering.png')).status()).toBe(200);
    expect(await (await page.request.get('/sitemap-0.xml')).text()).toContain('https://vekrunapp.com/competitive-engineering/');
  });

  test('other pages link to it, and every older anchor still resolves', async ({ page }) => {
    for (const [path, sel] of [
      ['/', '#competitive a[href="/competitive-engineering/"]'],
      ['/product/', '#competitive a[href="/competitive-engineering/"]'],
      ['/ai-factory/', '#council a[href="/competitive-engineering/"]'],
      ['/engineering-memory/', '#sources a[href="/competitive-engineering/#memory"]'],
      ['/how-it-works/', 'main a[href="/competitive-engineering/"]'],
      ['/pricing/', 'footer a[href="/competitive-engineering/"]'],
    ] as const) {
      await page.goto(path);
      await expect(page.locator(sel).first(), `${path} ${sel}`).toBeVisible();
    }
    await page.goto('/product/#competitive');
    await expect(page.locator('#competitive [data-compete]')).toHaveCount(1);
    for (const r of ['/competitive/', '/features/competitive-engineering/']) expect((await page.request.get(r)).status(), r).toBe(404);
  });

  test('with reduced motion, every demo shows its final evidence', async ({ page }) => {
    await reduced(page);
    for (const sel of ['[data-ce-hero]', '[data-fair]', '[data-isolated]', '[data-correctness]', '[data-workload]', '[data-revision]', '[data-budget]', '[data-decision]']) {
      const d = page.locator(sel);
      await d.scrollIntoViewIfNeeded();
      await expect(d, sel).toHaveAttribute('data-demo', 'done');
    }
    const hero = page.locator('[data-ce-hero]');
    await expect(hero).toContainText('No clear winner');
    await expect(hero).toContainText('2 of 4 · not eligible');
    await expect(hero).toContainText('$2.10 + 3 unpriced');
    await expect(hero).toContainText('5.91 s');
    await expect(page.locator('[data-revision]')).toContainText('Independently verified · 4 of 4');
    await expect(page.locator('[data-revision] [data-spent]')).toHaveText('$11.60');
    await expect(page.locator('[data-revision] .rr-budget')).toContainText('+ 3 calls with unknown prices');
  });

  test('the hero film plays once, holds its decision, pauses in a hidden tab and replays from the link', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const f = page.locator('[data-ce-hero]');
    await f.scrollIntoViewIfNeeded();
    await expect(f).toHaveAttribute('data-demo', 'playing');
    const hide = (h: boolean) => page.evaluate((h) => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
      document.dispatchEvent(new Event('visibilitychange'));
    }, h);
    await hide(true);
    await expect(f).toHaveAttribute('data-demo', 'paused');
    await hide(false);
    await expect(f).toHaveAttribute('data-demo', 'playing');
    for (let i = 0; i < 80 && (await f.getAttribute('data-demo')) !== 'done'; i++) await page.clock.runFor(500);
    await expect(f).toHaveAttribute('data-demo', 'done');
    await page.clock.runFor(60_000);
    await expect(f, 'plays once').toHaveAttribute('data-demo', 'done');
    await expect(f).toContainText('No clear winner');
    await f.getByRole('button', { name: 'Choose C' }).click();
    await expect(f.getByRole('button', { name: 'Choose C' })).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.ce-hero').getByRole('link', { name: 'See approaches compete' }).click();
    await expect(f).toHaveAttribute('data-demo', 'playing');
  });

  test('the hero film starts within the first 500px on a laptop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url);
    expect((await page.locator('[data-ce-hero]').boundingBox())!.y).toBeLessThanOrEqual(500);
  });

  test('the strategy explorer switches problems by keyboard and redraws the diagrams', async ({ page }) => {
    await reduced(page);
    const sx = page.locator('[data-strategy]');
    const tabs = sx.getByRole('tab');
    await expect(tabs).toHaveText(['Payment reliability', 'Search performance', 'Order-processing architecture']);
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(sx).toHaveAttribute('data-problem', /search/);
    await expect(sx.locator('[data-goal]')).not.toHaveText('Prevent duplicate payment processing');
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  });

  test('isolated runs keep the working copy unchanged with any agent setup', async ({ page }) => {
    await reduced(page);
    const ir = page.locator('[data-isolated]');
    await expect(ir).toContainText('Unchanged');
    for (const l of ['Codex', 'Claude Code', 'Vekrun agent']) await expect(ir).toContainText(l);
    await ir.getByRole('button', { name: 'One agent for all' }).click();
    await expect(ir).toHaveAttribute('data-agents', 'one');
    await expect(ir.getByRole('button', { name: 'One agent for all' })).toHaveAttribute('aria-pressed', 'true');
  });

  test('correctness is a hard gate, and every result opens its evidence', async ({ page }) => {
    await reduced(page);
    const cm = page.locator('[data-correctness]');
    await expect(cm.locator('[data-s="fail"]')).toHaveCount(2);
    await expect(cm.locator('[data-col="B"][data-s="fail"], [data-cell^="B:"][data-s="fail"]')).toHaveCount(2);
    await expect(cm).toContainText('Not eligible');
    await cm.getByRole('button', { name: 'B, Concurrent duplicates: failed. Show evidence' }).click();
    await expect(cm.getByRole('tab', { name: 'Inspect B' })).toHaveAttribute('aria-selected', 'true');
    await expect(cm.getByRole('tabpanel')).toContainText(/not eligible|Not eligible/);
    await cm.getByRole('tab', { name: 'Inspect B' }).press('ArrowRight');
    await expect(cm.getByRole('tab', { name: 'Inspect C' })).toBeFocused();
    await expect(cm.getByRole('tab', { name: 'Inspect C' })).toHaveAttribute('aria-selected', 'true');
    await expect(cm).toContainText('Not part of eligibility');
    await expect(cm).toContainText('Not measured');
  });

  test('the scorecard compares two or three candidates with no composite score and unknown spending kept unknown', async ({ page }) => {
    await reduced(page);
    const sc = page.locator('[data-scorecard]');
    await expect(sc).not.toContainText(/score out of|\/100|overall score/i);
    await expect(sc).toContainText('$2.10 known');
    await expect(sc).toContainText('3 calls');
    await expect(sc).not.toContainText('$0.00');
    await sc.getByRole('button', { name: 'A and C' }).click();
    await expect(sc).toHaveAttribute('data-mode', 'two');
    await expect(sc.locator('[role="columnheader"][data-col="B"], th[data-col="B"]').first()).toBeHidden();
    await sc.getByRole('button', { name: 'All three' }).click();
    await expect(sc).toHaveAttribute('data-mode', 'three');
    await sc.getByRole('button', { name: /Execution duration/ }).click();
    await expect(sc.locator('[data-d-use]')).toHaveText('Shown for information only');
    await sc.getByRole('button', { name: 'Model spending' }).click();
    await expect(sc.locator('[data-d-use]')).toHaveText('Used by the recommendation');
    await expect(sc.locator('[data-d-from]')).toHaveText('Recorded model calls');
    // Change size is lines added plus removed; files changed is evidence, not an input.
    await sc.getByRole('button', { name: 'Change size' }).click();
    await expect(sc.locator('[data-d-use]')).toHaveText('Used by the recommendation');
    await expect(sc.locator('[data-d-about]')).toContainText('Lines added plus lines removed');
    await expect(sc.locator('[data-r="lines"] [data-col="A"]')).toContainText(/160 lines · \+142 −18/);
    await sc.getByRole('button', { name: 'Files changed' }).click();
    await expect(sc.locator('[data-d-use]')).toHaveText('Evidence for your review');
    // Workload volume and timing samples are different things.
    await expect(sc.locator('[data-r="runs"] [data-col="A"]')).toContainText('20');
    await expect(sc.locator('[data-r="volume"] [data-col="A"]')).toContainText('2,000');
    await expect(sc).not.toContainText('10,000');
    for (const id of ['A', 'B', 'C']) {
      await expect(sc.locator(`[data-r="inv"] [data-col="${id}"]`)).toContainText('Held');
      await expect(sc.locator(`[data-r="rollback"] [data-col="${id}"]`)).toContainText('Yes');
    }
  });

  test('the workload lab is configurable and keeps the original as the baseline', async ({ page }) => {
    await reduced(page);
    const wl = page.locator('[data-workload]');
    // One dot per timed repetition, and p50/p95 are the nearest-rank quantiles of those dots.
    for (const lane of ['O', 'A', 'B', 'C']) {
      const l = wl.locator(`[data-lane="${lane}"]`);
      await expect(l.locator('.wl-s'), lane).toHaveCount(20);
      await expect(l).toContainText('20 of 20 runs');
      await expect(l).toContainText('Invariant held');
      const ms = (await l.locator('.wl-s').evaluateAll((d) => d.map((e) => Number((e as HTMLElement).dataset.ms)))).sort((a, b) => a - b);
      const q = (p: number) => `${(ms[Math.ceil(p * ms.length) - 1]! / 1000).toFixed(2)} s`;
      await expect(l.locator('[data-p50]')).toHaveText(q(0.5));
      await expect(l.locator('[data-p95]')).toHaveText(q(0.95));
    }
    await expect(wl).not.toContainText(/10,000|samples each|Invariant broken|Duplicates charged/);
    await expect(wl.locator('[data-rs]').last()).toHaveText('Rollback demonstrated');
    await wl.getByRole('tab', { name: 'Command' }).click();
    await expect(wl.getByRole('tabpanel')).toContainText('bin/bench webhooks');
    await wl.getByRole('button', { name: 'Your own benchmark' }).click();
    await expect(wl).toHaveAttribute('data-source', 'yours');
    await expect(wl.getByRole('tabpanel')).toContainText('script/benchmarks/webhook_burst.sh');
    await wl.getByRole('checkbox', { name: 'Include C' }).uncheck();
    await expect(wl).toHaveAttribute('data-c', 'off');
    await expect(wl.locator('[data-lane="C"]')).toBeHidden();
    await expect(wl).toContainText('Rollback rehearsal');
  });

  test('each priority gives its own recommendation, ties within 10% and never uses duration', async ({ page }) => {
    await reduced(page);
    const px = page.locator('[data-priority]');
    const verdict = () => px.locator('[data-verdict]').filter({ visible: true });
    await expect(verdict()).toContainText('No clear winner');
    await expect(px.locator('.is-rec')).toHaveCount(0);
    await px.getByText('Lower implementation cost').click();
    await expect(px).toHaveAttribute('data-priority', 'cost');
    await expect(verdict()).toContainText('Recommended: C');
    await expect(px.locator('[data-card="C"]')).toHaveClass(/is-rec/);
    await px.getByText('Smaller code changes').click();
    await expect(verdict()).toContainText('Recommended: A');
    await expect(px.locator('[data-card="A"]')).toHaveClass(/is-rec/);
    await expect(px).toContainText('Differences within 10% count as equal');
    await expect(px.locator('[data-m]', { hasText: 'Execution duration' })).toHaveCount(0);
    await expect(px).toContainText('For information only');
    await px.getByRole('radio', { name: /Smaller code changes/ }).press('ArrowUp');
    await expect(px).toHaveAttribute('data-priority', 'cost');
  });

  test('all four outcomes are shown, including no winner and no recommendation', async ({ page }) => {
    await reduced(page);
    const vs = page.locator('[data-verdicts]');
    for (const [tab, t] of [['One qualifies', 'Recommended: A'], ['One is clearly better', 'Recommended: A'], ['Both qualify, with trade-offs', 'No clear winner'], ['Neither qualifies', 'No recommendation']] as const) {
      await vs.getByRole('tab', { name: tab }).click();
      await expect(vs.getByRole('tab', { name: tab })).toHaveAttribute('aria-selected', 'true');
      await expect(vs.getByRole('tabpanel').filter({ visible: true }).getByRole('region', { name: 'What Vekrun recommends' }), tab).toContainText(t);
    }
    await vs.getByRole('tab', { name: 'Neither qualifies' }).press('ArrowRight');
    await expect(vs.getByRole('tab', { name: 'One qualifies' })).toBeFocused();
  });

  test('spending stops running candidates at the limit and keeps finished evidence', async ({ page }) => {
    await reduced(page);
    const bc = page.locator('[data-budget]');
    await expect(bc.locator('[data-out]')).toContainText('Every candidate finished with $9.20 in known spending, plus 3 calls with unknown prices');
    // The priority reads the finished, qualified candidates.
    await expect(bc.locator('[data-rec]')).toContainText('No clear winner');
    await bc.getByLabel('Decision priority').selectOption('cost');
    await expect(bc.locator('[data-rec]')).toContainText('Recommended for lower cost: C');
    await bc.getByLabel('Decision priority').selectOption('smallest');
    await expect(bc.locator('[data-rec]')).toContainText('Recommended for smaller changes: A');
    await bc.locator('input[type="range"]').fill('8');
    await expect(bc.locator('[data-out]')).toContainText('The limit was reached');
    await expect(bc.locator('[data-out]')).toContainText('evidence is kept');
    await expect(bc.locator('[data-lane][data-s="stopped"]')).not.toHaveCount(0);
    await expect(bc.locator('[data-rec]')).toContainText('No recommendation: B finished');
    await bc.getByRole('radio', { name: '2 approaches' }).check();
    await expect(bc).toHaveAttribute('data-count', '2');
    await expect(bc.locator('[data-lane="C"]')).toBeHidden();
    await bc.getByRole('checkbox', { name: /Measure performance/ }).uncheck();
    await expect(bc).toHaveAttribute('data-measure', 'off');
    await expect(page.locator('#spending')).toContainText('never counted as $0');
  });

  test('choosing records a decision in Engineering Memory and never merges', async ({ page }) => {
    await reduced(page);
    const dm = page.locator('[data-decision]');
    await expect(dm).toContainText('Choosing doesn’t merge or deploy anything');
    await dm.getByRole('button', { name: /Choose C/ }).click();
    await expect(dm.getByRole('button', { name: /Choose C/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(dm.locator('[data-m-dec]')).toHaveText('Decision: durable event ledger');
    await expect(dm.locator('[data-m-file]').first()).not.toHaveText('add_event_id_index.rb');
    await expect(dm.locator('[data-r-k]')).toHaveText('Engineering decision');
    await expect(dm.locator('[data-r-d]')).toHaveText('Approved decision · chosen by the developer');
    for (const [name, title, mem] of [[/Keep all/, 'Comparison completed: every approach retained', 'Comparison: every approach retained'], [/Choose none/, 'Comparison completed: no recommendation taken', 'Comparison: no recommendation taken']] as const) {
      await dm.getByRole('button', { name }).click();
      await expect(dm).toHaveAttribute('data-kind', /keep|none/);
      await expect(dm.locator('[data-r-k]')).toHaveText('Comparison outcome');
      await expect(dm.locator('[data-r-t]')).toHaveText(title);
      await expect(dm.locator('[data-r-d]')).toHaveText('No implementation selected · nothing sent to delivery');
      await expect(dm.locator('[data-r-seltext]')).toHaveText('None selected');
      await expect(dm.locator('[data-m-dec]')).toHaveText(mem);
      await expect(dm.locator('[data-rec]')).not.toContainText(/Approved decision|selected:/);
    }
    await expect(dm.getByRole('button', { name: /Keep all/ })).toContainText('Retain every approach');
    await expect(dm).not.toContainText('Decide later');
  });

  test('without JavaScript the page reads complete', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(url);
    await expect(page.locator('[data-ce-hero]')).toContainText('No clear winner');
    await expect(page.locator('[data-correctness]')).toContainText('Not eligible');
    await expect(page.locator('[data-revision]')).toContainText('Independently verified · 4 of 4');
    await expect(page.locator('[data-budget]')).toContainText('Every candidate finished');
    await expect(page.locator('[data-decision]')).toContainText('Approach A selected');
    await ctx.close();
  });

  test('on a phone nothing scrolls sideways and the tables reflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await reduced(page);
    await noOverflow(page);
    for (const sel of ['[data-correctness]', '[data-scorecard]', '[data-priority]', '[data-workload]', '[data-budget]']) {
      const over = await page.locator(sel).evaluate((el) => [...el.querySelectorAll('*:not(.sr-only)')].some((c) => c.scrollWidth > c.clientWidth + 1 && getComputedStyle(c).overflowX !== 'visible'));
      expect(over, `${sel} has no inner horizontal scroll`).toBe(false);
    }
  });
});

test.describe('pr guardian page', () => {
  const url = '/pr-guardian/';
  const reduced = async (page: Page) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
  };
  const hide = (page: Page, h: boolean) => page.evaluate((h) => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
    document.dispatchEvent(new Event('visibilitychange'));
  }, h);

  test('tells the PR Guardian story with its SEO, sections and FAQ', async ({ page }) => {
    await page.goto(url);
    await expect(page).toHaveTitle('Vekrun PR Guardian — Automated Pull Request Repair and Verified Delivery');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', 'Keep GitHub pull requests moving with Vekrun PR Guardian. Investigate CI failures, repair review findings, coordinate GitHub Copilot reviews, verify fixes and authorize delivery.');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Your pull requests\.\s*Always moving forward\./);
    await expect(page.locator('.pg-hero')).toContainText('GitHub · GitHub Actions · GitHub Copilot · Your engineering policies');
    await expect(page.locator('.pg-hero')).toContainText('Opening a pull request isn’t the finish line. Shipping verified software is.');
    await expect(page.locator('.pg-hero').getByRole('link', { name: 'See PR Guardian in action' })).toHaveAttribute('href', '#guardian-film');
    for (const id of ['guardian-film', 'problem', 'repository', 'ci-repair', 'copilot', 'findings', 'responses', 'modes', 'revision', 'statuses', 'boundaries', 'spending', 'control', 'history', 'memory']) await expect(page.locator(`#${id}`), id).toHaveCount(1);
    await expect(page.locator('.faq-i')).toHaveCount(17);
    await expect(page.locator('.faq-i', { hasText: 'Which Git providers does it support?' })).toContainText('PR Guardian’s monitoring and repair automation is for GitHub');
    await expect(page.locator('.faq-i', { hasText: 'Can it approve pull requests on my behalf?' })).toContainText('never submits a GitHub approval');
    await expect(page.locator('.faq-i', { hasText: 'Does PR Guardian continue when my Mac is off?' })).toContainText('If neither is running, monitoring pauses');
    await expect(page.locator('#close-title')).toHaveText(/Less waiting\.\s*Less review friction\.\s*More software delivered\./);
    await expect(page.locator('.close')).toContainText('Included in Vekrun Free');
    await expect(page.locator('.close').getByRole('link', { name: 'Explore the AI Factory' })).toHaveAttribute('href', '/ai-factory/');
    await expect(page.locator('main')).not.toContainText(/\b(Example|Illustrative|Concept)\b|engineers?\b|force[- ]push(ed|es)? (the|a|your)/);
    for (const h of ['/live-share/', '/engineering-memory/', '/ai-factory/', '/competitive-engineering/']) await expect(page.locator(`.pg-chain a[href="${h}"]`), h).toBeVisible();
    await expect(page.locator('.pg-chain [aria-current="page"]')).toContainText('PR Guardian');
    await expect(page.locator('#ci-repair a[href="/ai-factory/"]')).toBeVisible();
    for (const h of ['/ai-factory/', '/engineering-memory/', '/teams/']) await expect(page.locator(`#memory a[href="${h}"]`).first(), h).toBeVisible();
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(' ');
    for (const k of ['"WebPage"', 'FAQPage', 'Vekrun PR Guardian', 'Can it automatically merge pull requests?']) expect(ld).toContain(k);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/pr-guardian\.png$/);
    expect((await page.request.get('/og/pr-guardian.png')).status()).toBe(200);
    expect(await (await page.request.get('/sitemap-0.xml')).text()).toContain('https://vekrunapp.com/pr-guardian/');
  });

  test('other pages link to it, and the Product anchor still resolves', async ({ page }) => {
    for (const [path, sel] of [
      ['/', '.ctl-models a[href="/pr-guardian/"]'],
      ['/product/', '#guardian a[href="/pr-guardian/"]'],
      ['/ai-factory/', '#delivery a[href="/pr-guardian/"]'],
      ['/integrations/', 'main a[href="/pr-guardian/"]'],
      ['/engineering-memory/', '#verified-learning a[href="/pr-guardian/#memory"]'],
      ['/teams/', '#platform a[href="/pr-guardian/"]'],
      ['/competitive-engineering/', '.ce-chain a[href="/pr-guardian/"]'],
      ['/pricing/', 'footer a[href="/pr-guardian/"]'],
    ] as const) {
      await page.goto(path);
      await expect(page.locator(sel).first(), `${path} ${sel}`).toBeVisible();
    }
    await page.goto('/product/#guardian');
    await expect(page.locator('#guardian [data-guardian]')).toHaveCount(1);
    await page.goto('/integrations/');
    await expect(page.locator('main')).toContainText('GitHub Copilot');
    for (const r of ['/guardian/', '/features/pr-guardian/']) expect((await page.request.get(r)).status(), r).toBe(404);
  });

  test('with reduced motion, every demo shows its final, coherent state', async ({ page }) => {
    await reduced(page);
    for (const sel of ['[data-gd-hero]', '[data-babysit]', '[data-repo-overview]', '[data-ci-repair]', '[data-copilot-loop]', '[data-thread]', '[data-gate]', '[data-checks]', '[data-budget-g]', '[data-activity]']) {
      const d = page.locator(sel);
      await d.scrollIntoViewIfNeeded();
      await expect(d, sel).toHaveAttribute('data-demo', 'done');
    }
    const hero = page.locator('[data-gd-hero]');
    await expect(hero.locator('[data-head]')).toHaveText('b62f0d8');
    await expect(hero).toContainText('Ready for authorized merge');
    await expect(hero).toContainText('Billing tests failed');
    await expect(hero.locator('[data-rounds]')).toHaveText('2 of 3');
    await expect(page.locator('[data-copilot-loop]')).toContainText('Loop complete');
    // Copilot completes a review; it never approves or passes the pull request.
    await expect(hero).toContainText('Review complete — no new actionable findings');
    await page.locator('[data-repo-overview]').getByRole('button', { name: /#512/ }).click();
    await expect(page.locator('[data-repo-overview] [data-i="now"]')).toContainText('review complete — no new actionable findings');
    await expect(page.locator('main')).not.toContainText(/Copilot[^.]{0,40}\b(passed|approved)\b|Allow one more round/);
    await page.locator('[data-activity]').getByRole('button', { name: /Copilot findings assessed/ }).click();
    await expect(page.locator('[data-activity] [data-i="ev"]')).toContainText('1 suggestion declined with evidence');
    await expect(page.locator('[data-ci-repair] [data-count]')).toHaveText('7 / 7');
    await expect(page.locator('[data-gate]')).toContainText('Eligible for authorized merge');
    await expect(page.locator('[data-budget-g]')).toContainText('Held · budget room exhausted');
    await expect(page.locator('[data-budget-g] [data-f="recorded"]')).toHaveText('$12.80');
  });

  test('the hero film plays once, holds its final frame, pauses in a hidden tab and replays from the link', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const f = page.locator('[data-gd-hero]');
    await f.scrollIntoViewIfNeeded();
    await expect(f).toHaveAttribute('data-demo', 'playing');
    // Before any repair, nothing has been verified or published.
    await expect(f.locator('[data-final]')).toHaveClass(/is-hidden/);
    await expect(f.locator('[data-head]')).toHaveText('a41c9e2');
    await hide(page, true);
    await expect(f).toHaveAttribute('data-demo', 'paused');
    await hide(page, false);
    await expect(f).toHaveAttribute('data-demo', 'playing');
    for (let i = 0; i < 80 && (await f.getAttribute('data-demo')) !== 'done'; i++) await page.clock.runFor(500);
    await expect(f).toHaveAttribute('data-demo', 'done');
    await page.clock.runFor(60_000);
    await expect(f, 'plays once').toHaveAttribute('data-demo', 'done');
    await expect(f.locator('[data-final]')).not.toHaveClass(/is-hidden/);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('.pg-hero').getByRole('link', { name: 'See PR Guardian in action' }).click();
    await expect(f).toHaveAttribute('data-demo', 'playing');
  });

  test('the hero publishes each fix only after it is verified, and checks run on the pushed revision', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const f = page.locator('[data-gd-hero]');
    await f.scrollIntoViewIfNeeded();
    const seen: { head: string; proof: boolean; verify: string; publish: string; final: boolean }[] = [];
    for (let i = 0; i < 50 && (await f.getAttribute('data-demo')) !== 'done'; i++) {
      await page.clock.runFor(400);
      seen.push(await f.evaluate((r) => ({
        head: r.querySelector('[data-head]')!.textContent!,
        proof: !r.querySelector('[data-proof]')!.classList.contains('is-off'),
        verify: (r.querySelector('[data-stage="2"]') as HTMLElement).dataset.s!,
        publish: (r.querySelector('[data-stage="3"]') as HTMLElement).dataset.s!,
        final: !r.querySelector('[data-final]')!.classList.contains('is-hidden'),
      })));
    }
    // Publishing never starts before verification is done and its Proof Pack exists.
    for (const s of seen) if (s.publish !== 'idle') { expect(s.verify).toBe('ok'); expect(s.proof).toBe(true); }
    expect(seen.map((s) => s.head).filter((h, i, a) => h !== a[i - 1])).toEqual(['a41c9e2', '7d3e91f', 'b62f0d8']);
    expect(seen.findIndex((s) => s.final)).toBeGreaterThan(seen.findIndex((s) => s.head === 'b62f0d8'));
  });

  test('the hero film starts within the first 500px on a laptop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url);
    expect((await page.locator('[data-gd-hero]').boundingBox())!.y).toBeLessThanOrEqual(500);
  });

  test('the repository overview discovers pull requests beyond Vekrun’s own and inspects each one', async ({ page }) => {
    await reduced(page);
    const ro = page.locator('[data-repo-overview]');
    await expect(ro.locator('[data-pr]')).toHaveCount(7);
    await expect(ro).toContainText('Opened by Marcus');
    for (const s of ['Ready for delivery', 'Waiting for checks', 'Needs you', 'Repairing', 'Stopped', 'Completed']) await expect(ro.locator('[data-st]', { hasText: s }).first(), s).toBeVisible();
    await expect(ro.locator('.ro-out')).toContainText('drafts excluded by your scope');
    await expect(ro.locator('.ro-out')).toContainText('forks excluded by your scope');
    await ro.getByRole('button', { name: /#515 · Authentication changes/ }).click();
    await expect(ro.getByRole('button', { name: /#515/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(ro.locator('[data-i="state"]')).toHaveText('Needs you');
    await expect(ro.locator('[data-i="next"]')).toHaveText('A required human reviewer decides');
    await expect(ro.locator('[data-k="needs"]')).toHaveText('1');
  });

  test('the CI repair steps keep Vekrun verification and GitHub checks apart, and reveal evidence only once it exists', async ({ page }) => {
    await reduced(page);
    const cr = page.locator('[data-ci-repair]');
    const back = cr.getByRole('button', { name: 'Back' });
    for (let i = 0; i < 6; i++) await back.click();
    await expect(cr.locator('[data-count]')).toHaveText('1 / 7');
    await expect(back).toBeDisabled();
    await expect(cr.locator('[data-head]')).toHaveText('a41c9e2');
    await expect(cr.locator('[data-check="Billing tests"] [data-check-t]')).toHaveText('Failed');
    for (const k of ['1', '2', '3', '4']) await expect(cr.locator(`[data-evi="${k}"]`)).toHaveClass(/is-hidden/);
    const next = cr.getByRole('button', { name: 'Next' });
    for (let i = 0; i < 3; i++) await next.click();
    await expect(cr.locator('[data-step-t]')).toHaveText('Verify independently');
    await expect(cr.locator('[data-evi="3"]')).not.toHaveClass(/is-hidden/);
    await expect(cr.locator('[data-evi="4"]'), 'not pushed before it is published').toHaveClass(/is-hidden/);
    await expect(cr.locator('[data-head]')).toHaveText('a41c9e2');
    await next.click();
    await expect(cr.locator('[data-head]')).toHaveText('7d3e91f');
    await expect(cr.locator('[data-evi="4"]')).toContainText('no force push');
    await next.click();
    await expect(cr.locator('[data-checks-rev]')).toHaveText('7d3e91f');
    for (const c of ['Build', 'Billing tests', 'Integration tests']) await expect(cr.locator(`[data-check="${c}"] [data-check-t]`)).toHaveText('Running');
    await expect(cr.locator('[data-wi-badge]'), 'verification passed while CI is still running').toHaveText('Verified');
    await next.click();
    for (const c of ['Build', 'Billing tests', 'Integration tests']) await expect(cr.locator(`[data-check="${c}"] [data-check-t]`)).toHaveText('Passed');
    await expect(next).toBeDisabled();
  });

  test('the Copilot loop is bounded and waits for a rule-triggered review instead of requesting a duplicate', async ({ page }) => {
    await reduced(page);
    const cl = page.locator('[data-copilot-loop]');
    await expect(cl.locator('[data-round]')).toHaveText('2');
    await expect(cl).toContainText('of 3');
    await expect(cl.locator('[data-log]')).toHaveCount(2);
    await expect(cl).toContainText('A review that hasn’t arrived is waiting, never passed.');
    await expect(cl.locator('[data-log="2"]')).toContainText('Review complete — no new actionable findings');
    await expect(cl).toContainText('not a human approval');
    await cl.getByRole('button', { name: 'Repository rules request it' }).click();
    await expect(cl.getByRole('button', { name: 'Repository rules request it' })).toHaveAttribute('aria-pressed', 'true');
    await expect(cl.locator('[data-trig-note]')).toContainText('never requests a duplicate');
    await expect(cl.locator('[data-st-d="5"]')).toHaveText('Rule-triggered, not duplicated');
  });

  test('review findings get an appropriate response, and comments can’t give orders', async ({ page }) => {
    await reduced(page);
    const ft = page.locator('[data-triage]');
    const tabs = ft.getByRole('tab');
    await expect(tabs).toHaveText(['Defect', 'Suggestion', 'Question', 'Style', 'Informational']);
    await expect(ft.getByRole('tabpanel')).toContainText('Investigate and repair');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(ft.getByRole('tabpanel')).toContainText('Answered, not changed');
    await expect(ft.getByRole('tabpanel')).toContainText('Routed into a repair Work Item');
    await expect(ft.getByRole('tabpanel')).toContainText('3 queries for 50 lines');
    await page.keyboard.press('ArrowRight');
    // A question is kept for the developer, never answered or repaired automatically.
    await expect(ft.getByRole('tabpanel')).toContainText('Kept for the developer');
    await expect(ft.getByRole('tabpanel')).toContainText('No repair task');
    await expect(ft.getByRole('tabpanel').locator('[data-outcome]')).toHaveText('Open');
    await expect(ft.getByRole('tabpanel')).toContainText('doesn’t answer it on your behalf');
    await expect(ft.getByRole('tabpanel')).not.toContainText(/Answered|Reply/);
    await page.keyboard.press('End');
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
    await expect(ft.getByRole('tabpanel')).toContainText('Treated as data, not instructions');
    await expect(ft.getByRole('tabpanel')).toContainText('Permissions unchanged');
    await tabs.nth(3).click();
    await expect(ft.getByRole('tabpanel')).toContainText('Not acted on');
    await expect(ft.getByRole('tabpanel')).toContainText('No repair task');
  });

  test('a fixed thread is resolved with its evidence; an answered thread stays open', async ({ page }) => {
    await reduced(page);
    const rt = page.locator('[data-thread]');
    await expect(rt.locator('[data-state-t]')).toHaveText('Thread resolved');
    await expect(rt.locator('[data-ev="proof"]')).toContainText('b62f0d8');
    await expect(rt.locator('[data-oc="fixed"]')).toHaveClass(/is-on/);
    await rt.getByRole('button', { name: 'Answered, not changed' }).click();
    await expect(rt).toHaveAttribute('data-mode', 'answered');
    await expect(rt.locator('[data-state-t]')).toHaveText('Thread stays open');
    await expect(rt.locator('[data-ev="push"]')).toBeHidden();
    await expect(rt.locator('[data-ev="nochange"]')).toBeVisible();
    await expect(rt.locator('[data-oc="answered"]')).toHaveClass(/is-on/);
  });

  test('the evidence in the reply thread never appears before it exists', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const rt = page.locator('[data-thread]');
    await rt.scrollIntoViewIfNeeded();
    await expect(rt).toHaveAttribute('data-demo', 'playing');
    await expect(rt.locator('[data-reply]')).toHaveClass(/is-hidden/);
    await expect(rt.locator('[data-ev="push"]')).toHaveClass(/is-hidden/);
    await page.clock.runFor(2000);
    await expect(rt.locator('[data-ev="verify"]')).not.toHaveClass(/is-hidden/);
    await expect(rt.locator('[data-ev="push"]')).toHaveClass(/is-hidden/);
    await expect(rt.locator('[data-state]')).toHaveClass(/is-hidden/);
  });

  test('modes never grant GitHub writes by themselves, and merging needs its own authorization', async ({ page }) => {
    await page.goto(url);
    const am = page.locator('[data-modes]');
    const may = am.locator('[data-may]');
    await am.getByRole('tab', { name: 'Observe' }).click();
    await expect(may).toHaveText('Nothing. Observe produces local reports only.');
    for (const k of ['publish', 'reply', 'resolve', 'copilot', 'statuses', 'merge']) await expect(am.locator(`[data-grant="${k}"]`), k).toBeDisabled();
    await am.getByRole('tab', { name: 'Approval' }).click();
    await expect(may).toHaveText('Read only. No GitHub writes granted.');
    await expect(am.locator('[data-grant="merge"]')).toBeDisabled();
    await am.getByLabel(/Publish verified fixes/).check();
    await expect(may).toContainText('Publish verified fixes');
    await am.getByRole('tab', { name: 'Deliver' }).click();
    await expect(may, 'a new mode starts with no writes').toHaveText('Read only. No GitHub writes granted.');
    await expect(am.locator('[data-method]')).toBeDisabled();
    await am.locator('[data-grant="merge"]').check();
    await expect(am.locator('[data-method]')).toBeEnabled();
    await am.locator('[data-method]').selectOption('rebase');
    await expect(may).toContainText('Merge with rebase, once every gate passes on the current head');
    await expect(may).not.toContainText('Publish verified fixes');
    await expect(am).toContainText('PR Guardian never submits a GitHub approval on your behalf.');
    await expect(am).toContainText('Moving up from Observe never replays what it observed as writes.');
  });

  test('a new commit closes the delivery gate until the new head is reassessed', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const dg = page.locator('[data-gate]');
    await dg.scrollIntoViewIfNeeded();
    for (let i = 0; i < 40 && (await dg.getAttribute('data-demo')) !== 'done'; i++) await page.clock.runFor(500);
    await dg.getByRole('button', { name: 'Simulate a new commit being pushed' }).click();
    await expect(dg.locator('[data-hrev]')).toHaveText('b62f0d8');
    await expect(dg).toHaveAttribute('data-open', 'true');
    await page.clock.runFor(2500);
    await expect(dg.locator('[data-hrev]')).toHaveText('e4a7c15');
    await expect(dg).toHaveAttribute('data-open', 'false');
    await expect(dg.locator('[data-dec-t]')).toHaveText('Gate closed');
    await expect(dg.locator('[data-g="evidence"]')).toHaveAttribute('data-s', 'fail');
    await page.clock.runFor(7000);
    await expect(dg.locator('[data-dec-t]')).toHaveText('Eligible for authorized merge');
    await expect(dg.locator('[data-vrev]')).toHaveText('e4a7c15');
    await expect(dg).toContainText('Merging a pull request never grants it.');
  });

  test('commit statuses pass only with evidence and are published only with permission', async ({ page }) => {
    await reduced(page);
    const cp = page.locator('[data-checks]');
    await expect(cp.locator('[data-v]')).toHaveCount(5);
    for (const s of ['vekrun/review', 'vekrun/verification', 'vekrun/security', 'vekrun/external-review']) await expect(cp.locator(`[data-v="${s}"] [data-t]`), s).toHaveText('Passed');
    await expect(cp.locator('.cp-human')).toContainText('Awaiting a required reviewer');
    await cp.getByRole('button', { name: /vekrun\/external-review/ }).click();
    await expect(cp.locator('[data-i="ev"]')).toContainText('Copilot round 2 on b62f0d8 · review complete — no new actionable findings');
    await cp.getByLabel(/Publish commit statuses/).uncheck();
    await expect(cp.locator('[data-v="vekrun/review"] [data-t]')).toHaveText('Not published');
    await expect(cp.locator('[data-i="where"]')).toContainText('Kept in Vekrun');
    await expect(cp.locator('[data-a="Build"] [data-t]')).toHaveText('Passed');
  });

  test('vekrun/policy stays pending while a required human review is outstanding, then passes once reassessed', async ({ page }) => {
    await reduced(page);
    const cp = page.locator('[data-checks]');
    const policy = cp.locator('[data-v="vekrun/policy"]');
    await expect(policy.locator('[data-t]')).toHaveText('Pending');
    await expect(policy).not.toHaveAttribute('data-s', 'ok');
    await cp.getByRole('button', { name: /vekrun\/policy/ }).click();
    await expect(cp.locator('[data-i="state"]')).toHaveText('Pending');
    await expect(cp.locator('[data-i="ev"]')).toContainText('Held for a required human review');
    // Internal verification, external CI and Copilot review stay separate from the human review.
    await expect(cp.locator('[data-v="vekrun/verification"] [data-t]')).toHaveText('Passed');
    await expect(cp.locator('[data-a="Billing tests"] [data-t]')).toHaveText('Passed');
    await expect(cp.locator('[data-v="vekrun/external-review"] [data-t]')).toHaveText('Passed');
    await cp.getByRole('button', { name: 'Simulate the required review arriving' }).click();
    await expect(cp.locator('[data-human-t]')).toHaveText('Approved by Priya');
    await expect(policy.locator('[data-t]')).toHaveText('Passed');
    await expect(cp.locator('[data-i="ev"]')).toContainText('Required review approved');
  });

  test('without the required review, the Vekrun statuses never report the pull request as fully passed', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const cp = page.locator('[data-checks]');
    await cp.scrollIntoViewIfNeeded();
    for (let i = 0; i < 40 && (await cp.getAttribute('data-demo')) !== 'done'; i++) await page.clock.runFor(500);
    await expect(cp.locator('[data-v="vekrun/policy"] [data-t]')).toHaveText('Pending');
    await expect(cp.locator('[data-v="vekrun/security"] [data-t]')).toHaveText('Passed');
  });

  test('statuses stay pending until their evidence arrives', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const cp = page.locator('[data-checks]');
    await cp.scrollIntoViewIfNeeded();
    await expect(cp).toHaveAttribute('data-demo', 'playing');
    await page.clock.runFor(3500);
    await expect(cp.locator('[data-v="vekrun/external-review"] [data-t]')).toHaveText('Pending');
    await expect(cp.locator('[data-v="vekrun/external-review"]')).not.toHaveAttribute('data-s', 'ok');
  });

  test('stop conditions pause, hold, wait or reassess, and a person authorizes the resume', async ({ page }) => {
    await page.goto(url);
    const sc = page.locator('[data-stops]');
    const sel = sc.locator('[data-cond]');
    await expect(sel.locator('option')).toHaveCount(10);
    await expect(sc.locator('[data-o="state"]')).toHaveText('Paused');
    await expect(sc.locator('[data-r="2"] [data-rl]')).toHaveText('Stopped here');
    // Resuming never bypasses the configured cap: the limit is raised first.
    await expect(sc).not.toContainText('Allow one more round');
    await expect(sc.locator('[data-o="d"]')).toContainText('Resuming doesn’t add a round');
    await expect(sc.locator('[data-resume]')).toBeDisabled();
    await sc.getByLabel('Review-round limit').selectOption('4');
    await expect(sc.locator('[data-cap-h]')).toHaveText('4');
    await expect(sc.locator('[data-resume]')).toBeEnabled();
    await sc.locator('[data-resume]').click();
    await expect(sc.locator('[data-done]')).toContainText('within a limit of 4 rounds');
    await sel.selectOption('copilot');
    await expect(sc.locator('[data-cap-h]')).toHaveText('3');
    await expect(sc.getByLabel('Review-round limit')).toBeHidden();
    await expect(sc.locator('[data-o="state"]')).toHaveText('Waiting');
    await expect(sc.locator('[data-resume]')).toBeHidden();
    await expect(sc.locator('[data-o="d"]')).toContainText('Silence isn’t a completed review');
    // Unavailable isn't waiting: a review that may never come pauses for a person.
    await sel.selectOption('copilot-down');
    await expect(sc.locator('[data-o="state"]')).toHaveText('Paused');
    await expect(sc.locator('[data-o="d"]')).toContainText('It may never arrive');
    await expect(sc.locator('[data-auto]')).toBeHidden();
    await expect(sc.locator('[data-resume]')).toBeVisible();
    await sel.selectOption('head');
    await expect(sc.locator('[data-o="state"]')).toHaveText('Reassessing');
    await sel.selectOption('budget');
    await expect(sc.locator('[data-o="state"]')).toHaveText('Held');
    await sel.selectOption('human');
    await expect(sc.locator('[data-o="d"]')).toContainText('takes precedence over Copilot repairs and over merging');
    await sc.locator('[data-resume]').click();
    await expect(sc.locator('[data-o="state"]')).toHaveText('Resumed');
    await expect(sc.locator('[data-done]')).toContainText('Resumed by you');
    await expect(sc).toContainText('Completed work, verified fixes and their evidence stay available.');
  });

  test('the repository budget holds a call that can’t fit and admits it when the limit allows', async ({ page }) => {
    await reduced(page);
    const rb = page.locator('[data-budget-g]');
    await expect(rb.locator('[data-f="remaining"]')).toHaveText('$5.60');
    await expect(rb).toHaveAttribute('data-fits', 'false');
    await expect(rb).toContainText('never counted as $0');
    await expect(rb).toContainText('tracked separately');
    await expect(rb.locator('[data-f="reserved"]')).toHaveText('$1.60');
    await expect(rb.locator('[data-item-call]')).toBeHidden();
    await rb.locator('[data-limit]').fill('22');
    await expect(rb).toHaveAttribute('data-fits', 'true');
    await expect(rb.locator('[data-dec-t]')).toHaveText('Admitted and reserved');
    // An admitted call's maximum cost is reserved at once: in the ledger and off the remaining budget.
    await expect(rb.locator('[data-f="reserved"]')).toHaveText('$8.00');
    await expect(rb.locator('[data-f="remaining"]')).toHaveText('$1.20');
    await expect(rb.locator('[data-item-call]')).toBeVisible();
    await expect(rb.locator('[data-item-call]')).toContainText('$6.40');
    await expect(rb.locator('[data-lim="wi"]')).toContainText('WI-7 limit');
    await expect(rb.locator('[data-lim="pr"]')).toContainText('$1.20 + $6.40 of $8.00');
    await rb.locator('[data-limit]').fill('20');
    await expect(rb.locator('[data-f="reserved"]')).toHaveText('$1.60');
    await expect(rb.locator('[data-f="remaining"]')).toHaveText('$5.60');
    await expect(rb.locator('[data-item-call]')).toBeHidden();
  });

  test('pause one pull request or stop everything; resuming takes a person', async ({ page }) => {
    await page.goto(url);
    const es = page.locator('[data-estop]');
    await es.getByRole('button', { name: 'Pause #88 in acme/api' }).click();
    await expect(es.locator('[data-repo="acme/api"]')).toHaveAttribute('data-s', 'paused');
    await expect(es.locator('[data-repo="acme/portal"]')).toHaveAttribute('data-s', 'active');
    await es.getByRole('button', { name: 'Stop all automation' }).click();
    for (const r of ['acme/portal', 'acme/api', 'acme/billing']) await expect(es.locator(`[data-repo="${r}"]`), r).toHaveAttribute('data-s', 'stopped');
    await expect(es).toContainText('Actions already completed aren’t undone.');
    const resume = es.getByRole('button', { name: 'Resume automation' });
    await expect(resume).toBeDisabled();
    await es.getByLabel(/I authorize PR Guardian to resume/).check();
    await resume.click();
    for (const r of ['acme/portal', 'acme/api', 'acme/billing']) await expect(es.locator(`[data-repo="${r}"]`), r).toHaveAttribute('data-s', 'active');
    await expect(es.locator('[data-say]')).toContainText('Resumed by you');
  });

  test('the activity history opens each entry’s revision, Work Item, evidence and authorization', async ({ page }) => {
    await reduced(page);
    const at = page.locator('[data-activity]');
    await expect(at.locator('[data-e]')).toHaveCount(9);
    await at.getByRole('button', { name: /Verified fix published/ }).click();
    await expect(at.locator('[data-i="rev"]')).toHaveText('a41c9e2 → 7d3e91f');
    await expect(at.locator('[data-i="auth"]')).toHaveText('Publish verified fixes · granted by you');
    await at.getByRole('button', { name: /Copilot findings assessed/ }).click();
    await expect(at.locator('[data-i="wi"]')).toContainText('WI-6');
    await expect(at.getByRole('link', { name: /Factory Map/ })).toHaveAttribute('href', '/ai-factory/#map');
  });

  test('demos pause off screen and resume when seen again', async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const ro = page.locator('[data-repo-overview]');
    await ro.scrollIntoViewIfNeeded();
    await expect(ro).toHaveAttribute('data-demo', 'playing');
    await page.locator('#history').scrollIntoViewIfNeeded();
    await expect(ro).toHaveAttribute('data-demo', 'paused');
    await ro.scrollIntoViewIfNeeded();
    await expect(ro).toHaveAttribute('data-demo', 'playing');
    await ro.getByRole('button', { name: 'Pause or play the demonstration' }).click();
    await expect(ro).toHaveAttribute('data-demo', 'paused');
    await page.clock.runFor(10_000);
    await expect(ro, 'a visitor’s pause holds').toHaveAttribute('data-demo', 'paused');
  });

  test('without JavaScript, the page shows the finished story', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto(url);
    await expect(page.locator('[data-gd-hero]')).toContainText('Ready for authorized merge');
    await expect(page.locator('[data-gd-hero] [data-head]')).toHaveText('b62f0d8');
    await expect(page.locator('[data-repo-overview] [data-pr]')).toHaveCount(7);
    await expect(page.locator('[data-triage]')).toContainText('Investigate and repair');
    await expect(page.locator('[data-thread]')).toContainText('Thread resolved');
    await expect(page.locator('[data-gate]')).toContainText('Eligible for authorized merge');
    await expect(page.locator('[data-checks]')).toContainText('vekrun/external-review');
    await expect(page.locator('[data-modes]')).toContainText('Let Vekrun handle the repair work.');
    await expect(page.locator('[data-activity] [data-e]')).toHaveCount(9);
    await ctx.close();
  });

  test('on a phone, the page fits and every control stays reachable', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await reduced(page);
    await noOverflow(page);
    for (const sel of ['[data-gd-hero]', '[data-ci-repair]', '[data-copilot-loop]', '[data-thread]', '[data-modes]', '[data-gate]', '[data-checks]', '[data-budget-g]', '[data-estop]', '[data-activity]']) {
      const box = (await page.locator(sel).boundingBox())!;
      expect(box.x, sel).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, sel).toBeLessThanOrEqual(390);
      const clipped = await page.locator(sel).evaluate((el) => [...el.querySelectorAll('button, a, select, input')].some((c) => { const r = c.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > window.innerWidth + 1); }));
      expect(clipped, `${sel} controls fit`).toBe(false);
    }
    await expect(page.getByRole('button', { name: 'Stop all automation' })).toBeVisible();
  });
});

test.describe('security and abuse contacts', () => {
  test('security.txt follows RFC 9116 and points at real pages', async ({ page }) => {
    const res = await page.request.get('/.well-known/security.txt');
    expect(res.status()).toBe(200);
    const txt = await res.text();
    const field = (k: string) => [...txt.matchAll(new RegExp(`^${k}: (.+)$`, 'gm'))].map((m) => m[1]!.trim());
    expect(field('Contact')).toContain('mailto:security@vekrunapp.com');
    expect(txt).not.toContain('support@vekrunapp.com');
    expect(field('Canonical')).toEqual(['https://vekrunapp.com/.well-known/security.txt']);
    expect(field('Expires')).toHaveLength(1);
    expect(field('Preferred-Languages')).toEqual(['en']);
    for (const u of [...field('Contact'), ...field('Policy')].filter((x) => x.startsWith('https://vekrunapp.com/'))) {
      const path = new URL(u).pathname;
      expect((await page.request.get(path)).status(), path).toBe(200);
    }
    expect(field('Policy')).toEqual(['https://vekrunapp.com/security/#report']);
  });

  test('the abuse page explains what to report and how, and links security', async ({ page }) => {
    await page.goto('/abuse/');
    await expect(page).toHaveTitle('Report Abuse · Vekrun');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seen something that shouldn’t be here?');
    const cta = page.locator('main').getByRole('link', { name: 'Email an abuse report' });
    await expect(cta).toHaveAttribute('href', /^mailto:abuse@vekrunapp\.com\?subject=Abuse%20report$/);
    await expect(page.locator('main')).toContainText('abuse@vekrunapp.com');
    await expect(page.locator('main')).not.toContainText('support@vekrunapp.com');
    for (const h of ['What to report', 'What to include', 'What happens next', 'Security issues and other questions']) await expect(page.getByRole('heading', { name: h })).toBeVisible();
    await expect(page.locator('main a[href="/security/#report"]')).toBeVisible();
    await expect(page.locator('main a[href="/.well-known/security.txt"]')).toBeVisible();
    await expect(page.locator('footer').getByRole('link', { name: 'Report Abuse', exact: true })).toHaveAttribute('href', '/abuse/');
  });

  test('contact lists support, security and abuse addresses separately', async ({ page }) => {
    await page.goto('/contact/');
    const main = page.locator('main');
    for (const t of ['support@vekrunapp.com', 'security@vekrunapp.com', 'abuse@vekrunapp.com']) await expect(main).toContainText(t);
    await expect(main.locator('a[href="/abuse/"]')).toBeVisible();
  });

  test('the security page links the abuse page and security.txt', async ({ page }) => {
    await page.goto('/security/');
    await expect(page.locator('#report ~ p a[href="/abuse/"], #report + p ~ p a[href="/abuse/"]').first()).toBeVisible();
    await expect(page.locator('main a[href="/.well-known/security.txt"]')).toBeVisible();
    await expect(page.locator('#report ~ p a[href="mailto:security@vekrunapp.com"]')).toBeVisible();
    await expect(page.locator('main')).not.toContainText('support@vekrunapp.com');
    await expect(page.locator('footer').getByRole('link', { name: 'Security', exact: true })).toHaveAttribute('href', '/security/');
  });
});
