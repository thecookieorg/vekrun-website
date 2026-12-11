/**
 * Guards for the structured content the site is generated from.
 * These run without Astro so they stay fast and catch editing mistakes early.
 */
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { footerColumns, primaryNav, primaryCta, personalCta, pricingCta, productSections, productSubAnchors, howSections, site, pricingTiers, tier, moneyBackDays, teamsDeployments, teamsInterestMailto, enterpriseMailto, earlyAccessMailto, teamsPlan, teamsPrice, usd } from '@/data/site';
import { comparisons, projectExamples } from '@/data/capabilities';
import { toolGroups, platforms, allTools, stackRows, toolById, modelIds, agentIds, hostingProviders } from '@/data/integrations';
import { redirects } from '../../astro.config.mjs';

const pagesDir = new URL('../../src/pages/', import.meta.url);
const pageExists = (route: string) => {
  const p = route.replace(/#.*$/, '').replace(/^\/|\/$/g, '');
  return p === '' ? existsSync(new URL('index.astro', pagesDir)) : existsSync(new URL(`${p}.astro`, pagesDir)) || existsSync(new URL(`${p}/index.astro`, pagesDir));
};

describe('plans and pricing', () => {
  it('offers Individual, Teams and Enterprise, with no separate self-hosted plan', () => {
    expect(pricingTiers.map((t) => t.name)).toEqual(['Individual', 'Teams', 'Enterprise']);
    expect(JSON.stringify(pricingTiers)).not.toMatch(/self-host|Vekrun Cloud|Vekrun Custom/i);
  });
  it('prices Teams at US$99 a month with two seats', () => {
    expect(tier('individual')).toMatchObject({ monthly: 0, who: 'For individual developers' });
    expect(tier('teams')).toMatchObject({ name: 'Teams', monthly: 99 });
    expect(teamsPlan).toEqual({ monthly: 99, includedSeats: 2, seatMonthly: 49 });
    expect(tier('enterprise')).toMatchObject({ monthly: null });
    expect(usd(1226)).toBe('US$1,226');
  });
  it('adds seats at US$49 a month each', () => {
    const table: [number, number][] = [[2, 99], [3, 148], [4, 197], [5, 246], [10, 491], [15, 736], [25, 1226], [50, 2451]];
    for (const [seats, monthly] of table) expect(teamsPrice(seats)).toEqual({ seats, monthly });
    expect(usd(teamsPrice(25).monthly)).toBe('US$1,226');
    expect(usd(teamsPrice(50).monthly)).toBe('US$2,451');
  });
  it('prices invalid seat counts as the nearest whole count of two or more, with no upper limit', () => {
    expect(teamsPrice(0).seats).toBe(2);
    expect(teamsPrice(1).seats).toBe(2);
    expect(teamsPrice(-5).seats).toBe(2);
    expect(teamsPrice(3.7).seats).toBe(3);
    expect(teamsPrice(Number.NaN).seats).toBe(2);
    expect(teamsPrice(1000)).toEqual({ seats: 1000, monthly: 99 + 49 * 998 });
  });
  it('gives Teams a 90-day money-back guarantee', () => {
    expect(moneyBackDays).toBe(90);
  });
  it('lists nothing as coming', () => {
    expect(JSON.stringify(pricingTiers)).not.toMatch(/coming|planned|\byet\b/i);
  });
  it('runs Teams hosted by Vekrun or, with Enterprise, dedicated or on your infrastructure, without naming its stack', () => {
    const all = JSON.stringify(teamsDeployments);
    expect(all).not.toMatch(/Rust|PostgreSQL/);
    expect(teamsDeployments.map((d) => d.name)).toEqual(['Hosted by Vekrun', 'Dedicated, managed by Vekrun', 'Your infrastructure']);
    expect(teamsDeployments.map((d) => d.plan)).toEqual(['Teams', 'Enterprise', 'Enterprise']);
  });
});

describe('email paths', () => {
  it('sends early access and Teams interest to the support inbox', () => {
    expect(site.earlyAccess.email).toBe('support@vekrunapp.com');
    // Each kind of report has its own mailbox; support stays for customers.
    expect(site.contact.securityEmail).toBe('security@vekrunapp.com');
    expect(site.contact.abuseEmail).toBe('abuse@vekrunapp.com');
    expect(site.contact.generalEmail).toBe('support@vekrunapp.com');
    expect(earlyAccessMailto).toBe('mailto:support@vekrunapp.com?subject=Vekrun%20early%20access');
    expect(teamsInterestMailto).toMatch(/^mailto:support@vekrunapp\.com\?subject=Vekrun%20Teams%20interest&body=/);
  });
  it('asks for consent, explains how to unsubscribe and asks about the team', () => {
    const body = decodeURIComponent(teamsInterestMailto.split('body=')[1]!);
    expect(body).toMatch(/interested in Vekrun Teams for my team\. Email me about availability/);
    expect(body).toMatch(/unsubscribe/);
    expect(body).toMatch(/Number of developers:/);
    expect(body).not.toMatch(/self-hosted/);
  });
  it('asks about Vekrun Enterprise, with the same consent', () => {
    expect(enterpriseMailto).toMatch(/^mailto:support@vekrunapp\.com\?subject=Vekrun%20Enterprise&body=/);
    const body = decodeURIComponent(enterpriseMailto.split('body=')[1]!);
    for (const k of ['unsubscribe', 'Number of developers:', 'Deployment (dedicated, managed by Vekrun, or on our infrastructure):', 'Identity, integration, support or private model requirements:']) expect(body).toContain(k);
  });
});

describe('availability', () => {
  it('offers early access instead of a public installer, without coming-soon wording', () => {
    expect(site.release.downloadAvailable).toBe(false);
    expect(site.release.line).toBe('Vekrun is in early access on macOS.');
    expect(JSON.stringify(site)).not.toMatch(/coming|\byet\b|not available/i);
  });
});

describe('navigation', () => {
  it('has Product, Teams, Pricing and Integrations, with Get Vekrun as the call to action', () => {
    expect(primaryNav.map((n) => n.label)).toEqual(['Product', 'Teams', 'Pricing', 'Integrations']);
    expect(primaryCta).toEqual({ label: 'Get Vekrun', href: '/download/' });
  });
  it('keeps Docs and Roadmap out of every navigation', () => {
    const all = [...primaryNav, primaryCta, ...footerColumns.flatMap((c) => c.items)];
    for (const n of all) {
      expect(n.label, n.href).not.toMatch(/docs|documentation|roadmap|benefits|cloud|enterprise/i);
      expect(n.href, n.label).not.toMatch(/^\/(docs|roadmap|features|cloud|benefits|ai-teams|open-source)\//);
    }
  });
  it('links only to pages that exist, with trailing slashes', () => {
    for (const n of [...primaryNav, primaryCta, personalCta, pricingCta, ...footerColumns.flatMap((c) => c.items)]) {
      expect(n.href, n.label).toMatch(/^\/(.*\/)?$/);
      expect(pageExists(n.href), n.href).toBe(true);
    }
  });
  it('keeps How It Works and Before & After reachable from the footer, with every other page', () => {
    expect(footerColumns.flatMap((c) => c.items).map((n) => n.label)).toEqual(expect.arrayContaining(['Product', 'How It Works', 'Before & After', 'Teams', 'Pricing', 'Integrations', 'Get Vekrun', 'Security', 'Privacy', 'Licence', 'Contact']));
  });
});

describe('redirects', () => {
  const entries = Object.entries(redirects) as [string, string][];
  it('retires docs, roadmap, the feature pages, Benefits and the old Cloud page', () => {
    for (const r of ['/docs/', '/roadmap/', '/features/', '/features/factory/', '/benefits/', '/cloud/']) expect(redirects, r).toHaveProperty([r]);
    for (const r of ['/docs/', '/roadmap/', '/benefits/', '/cloud/']) expect(pageExists(r), r).toBe(false);
    expect(redirects['/cloud/']).toBe('/teams/');
    expect(redirects['/benefits/']).toBe('/before-and-after/');
  });
  it('serves How It Works, Teams, Before & After and Pricing as real pages', () => {
    for (const r of ['/how-it-works/', '/teams/', '/before-and-after/', '/pricing/']) {
      expect(redirects, r).not.toHaveProperty([r]);
      expect(pageExists(r), r).toBe(true);
    }
  });
  it('sends every old URL straight to a live page and a real section, never through another redirect', () => {
    const anchors: Record<string, Set<string>> = {
      '/product/': new Set([...productSections.map((s) => s.id), ...productSubAnchors]),
      '/how-it-works/': new Set([...howSections.map((s) => s.id), 'inbox', 'compare']),
    };
    for (const [from, to] of entries) {
      const path = to.replace(/#.*$/, '');
      expect(path in redirects, `${from} -> ${to}`).toBe(false);
      expect(pageExists(path), `${from} -> ${to}`).toBe(true);
      if (anchors[path] && to.includes('#')) expect(anchors[path]!.has(to.split('#')[1]!), `${from} -> ${to}`).toBe(true);
    }
  });
});

describe('integrations', () => {
  it('has unique ids and puts model providers first, then optional coding agents', () => {
    const ids = allTools.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(toolGroups.map((g) => g.key)).toEqual(['models', 'agents', 'pm', 'git', 'monitoring', 'context']);
    expect(toolGroups[0]!.title).toBe('Model providers');
    expect(toolGroups[0]!.line).toMatch(/Vekrun’s own agent/);
    expect(toolGroups[0]!.tools.map((t) => t.tag)).toEqual(['Gateway', 'Direct', 'Local', 'Local']);
    expect(toolGroups[1]!.title).toMatch(/Optional/);
    expect(toolGroups[1]!.line).toMatch(/None of them is required/);
  });
  it('lists the shipped models and coding CLIs, and nothing that only connects through MCP', () => {
    expect(toolGroups[0]!.tools.map((t) => t.id)).toEqual(['openrouter', 'xai', 'ollama', 'lm-studio']);
    expect(toolGroups[1]!.tools.map((t) => t.id)).toEqual(['claude-code', 'codex', 'antigravity', 'grok-build']);
    const ids = allTools.map((t) => t.id);
    for (const gone of ['gemini-cli', 'kamal', 'docker', 'vercel', 'cloudflare', 'supabase', 'stripe', 'postgres', 'pagerduty', 'llama-cpp']) expect(ids, gone).not.toContain(gone);
    expect(ids).toContain('obsidian');
  });
  it('keeps Grok Build and xAI as two separate integrations, and the homepage lists match the groups', () => {
    expect(toolById('xai')?.name).toBe('xAI');
    expect(toolById('grok-build')?.name).toBe('Grok Build');
    expect(toolGroups[0]!.tools.map((t) => t.id)).not.toContain('grok-build');
    expect(toolGroups[1]!.tools.map((t) => t.id)).not.toContain('xai');
    expect([...modelIds]).toEqual(toolGroups[0]!.tools.map((t) => t.id));
    expect([...agentIds]).toEqual(toolGroups[1]!.tools.map((t) => t.id));
    expect(toolGroups[1]!.line).toMatch(/planning, permissions, verification and delivery/);
  });
  it('keeps the agreed stack in two rows', () => {
    const stack = stackRows.flat().map((t) => t.name);
    for (const n of ['Ruby on Rails', 'Laravel', 'Django', 'Node.js', 'Next.js', 'React', 'Python', 'TypeScript', 'Ruby', 'PHP', 'Expo', 'React Native', 'Flutter', 'Swift', 'Kotlin', 'Tauri', 'Electron', 'PostgreSQL', 'MySQL', 'Redis', 'Docker', 'Supabase']) expect(stack, n).toContain(n);
    expect(stackRows).toHaveLength(2);
  });
  it('lists Work Anywhere hosts apart from the integrations, with an official logo id each', () => {
    expect(hostingProviders.map((h) => h.name)).toEqual(['Hetzner', 'DigitalOcean', 'Vultr', 'Akamai Linode', 'AWS']);
    for (const h of hostingProviders) expect(toolGroups.flatMap((g) => g.tools).map((t) => t.id), h.id).not.toContain(h.id);
  });
  it('keeps Shopify, Supabase and Firebase among the platforms', () => {
    expect(platforms.map((p) => p.id)).toEqual(expect.arrayContaining(['shopify', 'supabase', 'firebase']));
  });
});

describe('capabilities', () => {
  it('compares eight moments, each with a before and an after', () => {
    expect(comparisons.map((c) => c.id)).toEqual(['starting', 'planning', 'implementation', 'verification', 'git', 'feedback', 'knowledge', 'models']);
    for (const c of comparisons) for (const k of ['before', 'after', 'beforeDetail', 'afterDetail'] as const) expect(c[k].length, `${c.id}.${k}`).toBeGreaterThan(10);
  });
  it('lists the Product chapters in order, with every older section kept as an anchor and no roadmap', () => {
    expect(productSections.map((s) => s.label)).toEqual(['Think', 'Build', 'Prove', 'Deliver', 'Remember', 'Collaborate', 'Control']);
    const all = [...productSections.map((s) => s.id), ...productSubAnchors];
    for (const a of ['collaborate', 'models', 'council', 'competitive', 'memory', 'live-share', 'browser', 'proof', 'production', 'delivery', 'work-anywhere', 'environments', 'voice', 'apps', 'stack', 'mobile', 'tools', 'architecture', 'board', 'experiments', 'improvement-lab', 'high-assurance', 'guardian', 'templates']) expect(all, a).toContain(a);
    expect(all).not.toContain('next');
    expect(new Set(all).size).toBe(all.length);
  });
  it('walks How It Works in six stages', () => {
    expect(howSections.map((s) => s.label)).toEqual(['Describe', 'Plan and compare', 'Build', 'Verify', 'Deliver', 'Remember']);
  });
  it('shows the agreed kinds of projects', () => {
    expect(projectExamples.map((e) => e.title).join(' ')).toMatch(/Rails.*Django.*Laravel.*Next\.js.*Expo.*Flutter.*Swift or Kotlin.*Tauri or Electron/);
  });
  it('never claims every review is independent or that models guarantee correctness', () => {
    const all = JSON.stringify({ comparisons, projectExamples });
    expect(all).not.toMatch(/every review is independent|guarantee|fully offline|never need to/i);
  });
});

describe('positioning', () => {
  it('leads with the central message', () => {
    expect(site.headline).toBe('The future of engineering is verified.');
    expect(site.subheadline).toBe('From idea to proven software.');
    expect(site.trust).toEqual(['Local-first', 'Download local AI models', 'Model-independent', 'Works with your stack', 'Free for individuals']);
  });
  it('is never open source or proprietary, and never says a coding-agent CLI is required', () => {
    for (const v of [site.tagline, site.headline, site.subheading, site.description, site.licence.summary]) expect(v).not.toMatch(/open[- ]source|proprietary|apache|10x|revolutioni[sz]e|future of coding/i);
    expect(site.description).toMatch(/No coding-agent subscription required/);
  });
});
