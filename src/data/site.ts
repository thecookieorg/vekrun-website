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
    model: 'Proprietary',
    summary: 'Vekrun is proprietary software. Vekrun Free costs nothing for individual developers. Vekrun Teams connects an engineering organization through Vekrun Cloud, hosted by Vekrun or, with Enterprise, on the organization’s own infrastructure.',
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
 * The Teams interest email. Every field is optional except the address the
 * visitor sends from; replying "unsubscribe" removes them.
 */
export const teamsInterestMailto = mailto(
  'Vekrun Teams interest',
  [
    'I’m interested in Vekrun Teams. Email me about Teams availability. I can unsubscribe by replying "unsubscribe".',
    '',
    'Number of developers:',
    'Vekrun Cloud or self-hosted (or not sure):',
    'What we want Teams for most:',
  ].join('\n'),
);

/**
 * Enterprise requirements: dedicated deployment, security requirements,
 * custom SLAs and support agreements. Enterprise is an arrangement around
 * Teams, not a plan. Same inbox, same rules as Teams interest.
 */
export const enterpriseMailto = mailto(
  'Vekrun enterprise requirements',
  [
    'I’d like to talk about enterprise requirements for Vekrun Teams. I can unsubscribe by replying "unsubscribe".',
    '',
    'Number of developers:',
    'Vekrun Cloud or self-hosted:',
    'Security, SLA or support requirements:',
  ].join('\n'),
);

export type Plan = {
  key: 'free' | 'teams';
  name: string;
  price: string;
  priceNote: string;
  /** A short qualifier under the price. */
  priceAlt?: string;
  audience: string;
  summary: string;
  /** Internal flag for plans without a checkout; never shown as a status. */
  planned: boolean;
  status?: string;
  /** A short line above the features, such as "Everything in Free, plus". */
  lead?: string;
  features: string[];
  /** A line under the features. */
  fine?: string;
  cta: { label: string; href: string };
  /** An optional second link, such as the plan's own page. */
  more?: { label: string; href: string };
};

/**
 * Teams pricing: one price per developer per month. No base fee, no minimum
 * seats and no usage fees of any kind: customers bring their own models and
 * compute. The same price whether Teams runs on Vekrun Cloud or self-hosted.
 */
export const teamsPricing = { perDeveloper: 49, currency: 'USD' } as const;

/** Monthly Teams price in USD for a team of `developers` (at least 1). */
export const teamsMonthly = (developers: number): number => Math.max(1, Math.floor(developers)) * teamsPricing.perDeveloper;

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/**
 * Where Teams runs: one platform, your choice of infrastructure. Vekrun
 * Cloud is our managed hosting and comes with Teams; self-hosted runs the
 * same Teams experience on the customer's own infrastructure. Code and agent
 * execution stay on the developers' machines either way.
 */
export const teamsDeployments = [
  {
    key: 'hosted',
    name: 'Vekrun Cloud',
    plan: 'Included with Teams',
    line: 'We manage the platform. Your team focuses on building software.',
    points: ['Managed infrastructure', 'Automatic platform updates', 'No server maintenance', 'Shared organizational intelligence'],
  },
  {
    key: 'customer',
    name: 'Self-hosted',
    plan: 'Available with Enterprise',
    line: 'Run Vekrun on your own infrastructure, inside your security perimeter.',
    points: ['Your infrastructure and data', 'Your network and access policies', 'Dedicated environment', 'Deployment assistance available'],
  },
] as const;

/**
 * Two plans. Free is the complete individual engineering platform, not a
 * trial. Teams connects an engineering organization, per developer, on
 * Vekrun Cloud or self-hosted. Enterprise requirements are a conversation,
 * not a third plan.
 */
export const plans: Plan[] = [
  {
    key: 'free',
    name: 'Free',
    price: '$0',
    priceNote: 'forever',
    audience: 'For individual developers',
    summary: 'Your own AI engineering team, running on your machine.',
    planned: false,
    lead: 'Your complete personal engineering platform',
    features: [
      'Engine and Coordinator',
      'Multi-model Council',
      'Competitive Engineering',
      'Personal Engineering Memory',
      'Architecture Explorer and Time Machine',
      'Change Impact Intelligence',
      'Proof Packs and verification',
      'PR automation and workflows',
      'Live Share',
      'Remote execution on your VPS',
      'CLI and MCP integrations',
      'Community support',
    ],
    cta: { label: 'Get Vekrun', href: '/download/' },
  },
  {
    key: 'teams',
    name: 'Teams',
    price: usd(teamsPricing.perDeveloper),
    priceNote: '/ developer / month',
    priceAlt: 'USD · No minimum seats · No base fee',
    audience: 'For engineering organizations',
    summary: 'Your entire engineering team. One shared intelligence.',
    planned: true,
    lead: 'Everything in Free, plus',
    features: [
      'Connected Engines',
      'Shared Engineering Memory',
      'Cross-developer coordination',
      'Shared verified Proof Packs',
      'Organization-wide standards',
      'Centralized safeguards and approvals',
      'SSO and role-based access',
      'AI spending policies',
      'Shared remote worker pools',
      'Cloud-hosted or self-hosted',
      'Email support',
    ],
    fine: 'No per-agent, per-task or per-PR fees. Bring your own models and compute.',
    cta: { label: 'Register Teams interest', href: teamsInterestMailto },
    more: { label: 'Explore Vekrun Teams', href: '/teams/' },
  },
];

/**
 * The pricing page: Individual is free, four organization plans are one flat
 * monthly price by size, and Enterprise is arranged. The organization plans
 * share the same capabilities and differ in how many members they cover.
 * The Teams page still prices per developer (`teamsPricing`) until it is
 * moved to these tiers.
 */
export type PricingTier = {
  key: 'individual' | 'tiny' | 'big' | 'scale' | 'massive' | 'enterprise';
  name: string;
  /** Monthly price in USD; `null` is arranged. */
  monthly: number | null;
  /** Members covered; `null` where no number applies. */
  members: number | null;
  size: string;
  line: string;
};

export const pricingTiers: PricingTier[] = [
  { key: 'individual', name: 'Individual', monthly: 0, members: null, size: 'Personal use', line: 'All supported engineering disciplines. Bring your own models.' },
  { key: 'tiny', name: 'Tiny', monthly: 49, members: 5, size: 'Up to 5 members', line: 'Small businesses, laboratories and engineering teams.' },
  { key: 'big', name: 'Big', monthly: 149, members: 25, size: 'Up to 25 members', line: 'Departments and growing companies.' },
  { key: 'scale', name: 'Scale', monthly: 399, members: 75, size: 'Up to 75 members', line: 'Multiple teams and cross-department adoption.' },
  { key: 'massive', name: 'Massive', monthly: 999, members: 200, size: 'Up to 200 members', line: 'Company-wide engineering collaboration.' },
  { key: 'enterprise', name: 'Enterprise', monthly: null, members: null, size: 'Larger organizations or special requirements', line: 'Dedicated infrastructure, self-hosting, contractual SLAs and advanced governance.' },
];

export const planByKey = (k: Plan['key']) => plans.find((p) => p.key === k)!;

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
      { label: 'Engine', href: '/engine/' },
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
