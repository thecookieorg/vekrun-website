/**
 * Guards for the structured content the site is generated from.
 * These run without Astro so they stay fast and catch editing mistakes early.
 */
import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { footerColumns, primaryNav, primaryCta, personalCta, pricingCta, productSections, productSubAnchors, howSections, site, individualPlan, organizationPlans, cloudPricing, teamsInterestMailto, earlyAccessMailto } from '@/data/site';
import { comparisons, projectExamples } from '@/data/capabilities';
import { toolGroups, platforms, allTools, stackRows, toolById, modelIds, agentIds, hostingProviders } from '@/data/integrations';
import { redirects } from '../../astro.config.mjs';

const pagesDir = new URL('../../src/pages/', import.meta.url);
const pageExists = (route: string) => {
  const p = route.replace(/#.*$/, '').replace(/^\/|\/$/g, '');
  return p === '' ? existsSync(new URL('index.astro', pagesDir)) : existsSync(new URL(`${p}.astro`, pagesDir)) || existsSync(new URL(`${p}/index.astro`, pagesDir));
};

describe('plans and pricing', () => {
  it('keeps the individual offer free', () => {
    expect(individualPlan).toMatchObject({ name: 'Individual', price: '$0' });
  });

  it('prices each organization once per month according to team size', () => {
    expect(organizationPlans).toEqual([
      { name: 'Tiny', teamSize: 'Up to 5 people', monthlyPrice: '$49' },
      { name: 'Big', teamSize: '6–25 people', monthlyPrice: '$149' },
      { name: 'Massive', teamSize: '26+ people', monthlyPrice: '$999' },
    ]);
  });

  it('describes optional cloud usage separately from the organization plans', () => {
    expect(cloudPricing.billing).toBe('Pay as you go');
    expect(cloudPricing.description).toContain('billed separately');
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
    expect(body).toMatch(/Email me about Teams availability/);
    expect(body).toMatch(/unsubscribe/);
    expect(body).toMatch(/Number of developers:/);
    expect(body).toContain('What we want to try:');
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
  it('offers a short path through the product, pricing and early access', () => {
    expect(primaryNav).toEqual([
      { label: 'How it works', href: '/product/' },
      { label: 'Pricing', href: '/pricing/' },
    ]);
    expect(primaryCta).toEqual({ label: 'Request early access', href: '/download/' });
  });
  it('links to product guides from one place in the footer', () => {
    expect(footerColumns[0]?.items).toEqual([
      { label: 'Product guides', href: '/product/#guides' },
      { label: 'For teams', href: '/teams/' },
      { label: 'Pricing', href: '/pricing/' },
    ]);
    expect(footerColumns[1]?.items.map((n) => n.href)).toEqual(['/contact/', '/security/', '/abuse/', '/privacy/', '/license/']);
  });
  it('links only to pages that exist, with trailing slashes on the paths', () => {
    for (const n of [...primaryNav, primaryCta, personalCta, pricingCta, ...footerColumns.flatMap((c) => c.items)]) {
      const path = n.href.split('#')[0]!;
      expect(path, n.label).toMatch(/^\/(.*\/)?$/);
      expect(pageExists(path), n.href).toBe(true);
    }
  });
});

describe('redirects', () => {
  const entries = Object.entries(redirects) as [string, string][];
  it('retires docs, roadmap, the feature pages, Benefits and the old Cloud page', () => {
    for (const r of ['/docs/', '/roadmap/', '/features/', '/features/factory/', '/benefits/', '/cloud/']) expect(redirects, r).toHaveProperty([r]);
    for (const r of ['/docs/', '/roadmap/', '/benefits/', '/cloud/']) expect(pageExists(r), r).toBe(false);
    expect(redirects['/cloud/']).toBe('/pricing/#hosting');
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
    expect(productSections.map((s) => s.label)).toEqual(['Explore', 'Think', 'Build', 'Prove', 'Deliver', 'Remember', 'Collaborate', 'Control']);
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
    expect(site.headline).toBe('Hand off the coding. Keep the final say.');
    expect(site.subheading).toContain('review before you merge');
  });
  it('is proprietary, never open source, and never says a coding-agent CLI is required', () => {
    for (const v of [site.headline, site.subheading, site.description, site.licence.summary]) expect(v).not.toMatch(/open[- ]source|apache|10x|revolutioni[sz]e|future of coding/i);
    expect(site.description).toContain('your own AI');
    expect(site.licence.model).toBe('Proprietary');
  });
});
