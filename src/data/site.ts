/**
 * Single source of truth for positioning, navigation, packages and pricing.
 * Components import from here so every page states the same facts.
 */

export const site = {
  name: 'Vekrun',
  domain: 'vekrunapp.com',
  url: 'https://vekrunapp.com',
  /** Category line, used in titles, the footer and structured data. */
  tagline: 'The future of engineering is verified.',
  headline: 'The future of engineering is verified.',
  subheadline: 'From idea to proven software.',
  subheading: 'Describe what you want built. Vekrun plans the work, coordinates AI models, writes and tests code in isolated environments, and delivers results you can verify.',
  description:
    'Vekrun is a local-first AI software engineering platform. Describe an outcome; Vekrun plans the work, coordinates the models you choose, builds and tests in isolated environments and delivers pull requests with the evidence attached. No coding-agent subscription required.',
  /** Short trust signals under the homepage hero. Each one must stay true. */
  trust: ['Local-first', 'Download local AI models', 'Model-independent', 'Works with your stack', 'Free for individuals'],
  licence: {
    summary: 'Vekrun is free for individual developers. Vekrun Teams connects an engineering organization, hosted by Vekrun; Vekrun Enterprise adds a dedicated managed or customer-hosted deployment.',
  },
  /**
   * Release facts. These must stay true: flip `downloadAvailable` only when a
   * signed installer is actually published.
   */
  release: {
    downloadAvailable: false,
    line: 'Vekrun is in early access on macOS.',
  },
  contact: {
    /** Vulnerability reports: the security page and security.txt. */
    securityEmail: 'security@vekrunapp.com' as string | null,
    /** Abuse reports: the abuse page. */
    abuseEmail: 'abuse@vekrunapp.com',
    /** General customer support. */
    generalEmail: 'support@vekrunapp.com' as string | null,
  },
  /**
   * Early access and Teams interest go to a real inbox by email: plain
   * mailto links, no forms and no third-party form service.
   */
  earlyAccess: {
    email: 'support@vekrunapp.com',
  },
} as const;

const mailto = (subject: string, body?: string) =>
  `mailto:${site.earlyAccess.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;

/** The early access email: subject only, the visitor writes the rest. */
export const earlyAccessMailto = mailto('Vekrun early access');

/**
 * Vekrun Teams interest email. Every field is optional except the address
 * the visitor sends from; replying "unsubscribe" removes them.
 */
export const teamsInterestMailto = mailto(
  'Vekrun Teams interest',
  [
    'I’m interested in Vekrun Teams for my team. Email me about availability. I can unsubscribe by replying "unsubscribe".',
    '',
    'Number of developers:',
    'What we want Vekrun for most:',
  ].join('\n'),
);

/**
 * Vekrun Enterprise: a dedicated Vekrun-managed deployment or one on the
 * customer's infrastructure, with agreed rollout, support and optional private
 * AI services, set out in an agreement. Same inbox, same rules.
 */
export const enterpriseMailto = mailto(
  'Vekrun Enterprise',
  [
    'I’d like to talk about Vekrun Enterprise. I can unsubscribe by replying "unsubscribe".',
    '',
    'Number of developers:',
    'Deployment (dedicated, managed by Vekrun, or on our infrastructure):',
    'Identity, integration, support or private model requirements:',
  ].join('\n'),
);

/** A price in US dollars, written the way the pricing pages show it: US$1,226. */
export const usd = (n: number) => `US$${n.toLocaleString('en-US')}`;

/**
 * Vekrun Teams, billed monthly. The base price includes two paid seats; each
 * further seat adds a monthly price. Seats are
 * people using the organization's engineering capabilities: billing-only
 * administrators, read-only viewers, agents, model profiles, devices and
 * parallel runs don't take one.
 */
export const teamsPlan = { monthly: 99, includedSeats: 2, seatMonthly: 49 } as const;

/**
 * What a Teams subscription costs for a number of paid seats. Anything that
 * isn't a whole number of at least two seats is clamped to one that is.
 */
export const teamsPrice = (seats: number) => {
  const n = Number.isFinite(seats) ? Math.max(teamsPlan.includedSeats, Math.floor(seats)) : teamsPlan.includedSeats;
  const monthly = teamsPlan.monthly + teamsPlan.seatMonthly * (n - teamsPlan.includedSeats);
  return { seats: n, monthly };
};

/**
 * Where Teams runs. Standard Teams is hosted by Vekrun; Enterprise is a
 * dedicated Vekrun-managed deployment or the customer's own infrastructure.
 * The Teams capabilities are the same everywhere, and code and agent execution
 * stay on the developers' machines and the workers they choose.
 */
export const teamsDeployments = [
  {
    key: 'hosted',
    name: 'Hosted by Vekrun',
    plan: 'Teams',
    line: 'We run and look after the organization service. Your team focuses on building software.',
  },
  {
    key: 'dedicated',
    name: 'Dedicated, managed by Vekrun',
    plan: 'Enterprise',
    line: 'Your own Vekrun deployment, kept apart from other organizations and run by us.',
  },
  {
    key: 'customer',
    name: 'Your infrastructure',
    plan: 'Enterprise',
    line: 'Vekrun on infrastructure you control, inside your security perimeter.',
  },
] as const;

/**
 * Three ways to buy, in USD. Individual is free: the desktop app, the CLI, the
 * VS Code extension, MCP for agents and every local workflow. Teams is billed
 * monthly with two seats included (`teamsPlan`) and a money-back guarantee
 * for the first 90 days. Enterprise is an agreement. Model-provider charges and
 * remote execution are separate from every plan.
 */
export type PricingTier = {
  key: 'individual' | 'teams' | 'enterprise';
  name: string;
  /** Monthly price in USD; `null` is set by agreement. */
  monthly: number | null;
  who: string;
  line: string;
};

export const pricingTiers: PricingTier[] = [
  { key: 'individual', name: 'Individual', monthly: 0, who: 'For individual developers', line: 'The full Vekrun experience on your own Mac, with the AI tools and models you choose.' },
  { key: 'teams', name: 'Teams', monthly: teamsPlan.monthly, who: 'For your engineering team', line: 'Give your team shared knowledge, approved workflows, and a consistent way to build and verify software.' },
  { key: 'enterprise', name: 'Enterprise', monthly: null, who: 'For your deployment and requirements', line: 'The same Vekrun platform, with the deployment, support, integrations, and private AI services your organization needs.' },
];

export const tier = (k: PricingTier['key']) => pricingTiers.find((t) => t.key === k)!;

/** Days after the first payment in which Vekrun Teams can be refunded in full. */
export const moneyBackDays = 90;

export type NavItem = { label: string; href: string };

/** The primary destinations. "Get Vekrun" is the header's call to action. */
export const primaryNav: NavItem[] = [
  { label: 'Product', href: '/product/' },
  { label: 'Teams', href: '/teams/' },
  { label: 'Pricing', href: '/pricing/' },
  { label: 'Integrations', href: '/integrations/' },
];

/** The header call to action: the Get Vekrun page, with early access first. */
export const primaryCta: NavItem = { label: 'Get Vekrun', href: '/download/' };

/**
 * The two conversion paths, used wherever a page ends. Early access is a real
 * email to the team (see `site.earlyAccess`).
 */
export const personalCta: NavItem = { label: 'Request early access', href: '/download/' };
export const pricingCta: NavItem = { label: 'See pricing', href: '/pricing/' };

export const footerColumns: { title: string; items: NavItem[] }[] = [
  {
    title: 'Vekrun',
    items: [
      { label: 'Product', href: '/product/' },
      { label: 'How It Works', href: '/how-it-works/' },
      { label: 'Vekrun Core', href: '/core/' },
      { label: 'Competitive Engineering', href: '/competitive-engineering/' },
      { label: 'Live Share', href: '/live-share/' },
      { label: 'Engineering Memory', href: '/engineering-memory/' },
      { label: 'PR Guardian', href: '/pr-guardian/' },
      { label: 'Before & After', href: '/before-and-after/' },
      { label: 'Teams', href: '/teams/' },
      { label: 'Pricing', href: '/pricing/' },
      { label: 'Integrations', href: '/integrations/' },
      { label: 'Get Vekrun', href: '/download/' },
    ],
  },
  {
    title: 'More',
    items: [
      { label: 'Security', href: '/security/' },
      { label: 'Report Abuse', href: '/abuse/' },
      { label: 'Privacy', href: '/privacy/' },
      { label: 'Licence', href: '/license/' },
      { label: 'Contact', href: '/contact/' },
    ],
  },
];

/** Sections of the Product page, used for its in-page index and for redirects. */
export const productSections: { id: string; label: string }[] = [
  { id: 'think', label: 'Think' },
  { id: 'build', label: 'Build' },
  { id: 'prove', label: 'Prove' },
  { id: 'deliver', label: 'Deliver' },
  { id: 'remember', label: 'Remember' },
  { id: 'collaborate', label: 'Collaborate' },
  { id: 'control', label: 'Control' },
];
/** Anchors inside Product chapters. Older URLs point at these, so each must stay on the page. */
export const productSubAnchors = ['competitive', 'experiments', 'improvement-lab', 'council', 'architecture', 'production', 'voice', 'board', 'work-anywhere', 'environments', 'templates', 'tools', 'apps', 'stack', 'mobile', 'proof', 'high-assurance', 'browser', 'delivery', 'guardian', 'memory', 'live-share', 'vekrun-to-vekrun', 'models', 'adaptive-planning', 'factory-map', 'composer', 'resume', 'verification', 'criteria', 'adaptive-verification', 'previews', 'deploy', 'handoff', 'reuse', 'failure-learning', 'context', 'time-machine', 'connected', 'spending', 'security', 'infrastructure'];

/** Sections of How It Works: the six stages, in order. */
export const howSections: { id: string; label: string }[] = [
  { id: 'describe', label: 'Describe' },
  { id: 'council', label: 'Plan and compare' },
  { id: 'factory', label: 'Build' },
  { id: 'verification', label: 'Verify' },
  { id: 'git', label: 'Deliver' },
  { id: 'remember', label: 'Remember' },
];
