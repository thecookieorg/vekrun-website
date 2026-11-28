/**
 * Single source of truth for positioning, navigation, packages and pricing.
 * Components import from here so every page states the same facts.
 */

export const site = {
  name: 'Vekrun',
  domain: 'vekrunapp.com',
  url: 'https://vekrunapp.com',
  /** Category line, used in titles, the footer and structured data. */
  tagline: 'Your AI engineering team. On your machine.',
  headline: 'Your AI engineering team. On your machine.',
  subheadline: 'From idea to verified software.',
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
    securityEmail: null as string | null,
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
    'Managed by Vekrun, or customer-hosted with Enterprise (or not sure):',
    'What we want Teams for most:',
  ].join('\n'),
);

/**
 * The Enterprise conversation, for customer-hosted Vekrun Cloud. Same inbox,
 * same rules as Teams interest.
 */
export const enterpriseMailto = mailto(
  'Vekrun Enterprise',
  [
    'I’d like to talk about Vekrun Enterprise and customer-hosted Vekrun Cloud. I can unsubscribe by replying "unsubscribe".',
    '',
    'Number of developers:',
    'Where we would host Vekrun Cloud:',
    'Security or compliance requirements:',
  ].join('\n'),
);

export type Plan = {
  key: 'free' | 'teams' | 'enterprise';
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
  cta: { label: string; href: string };
  /** An optional second link, such as the plan's own page. */
  more?: { label: string; href: string };
};

/**
 * Teams pricing. Flat monthly price for up to `included` developers, then a
 * fixed amount per developer beyond that, on Vekrun Cloud hosted by Vekrun.
 * Customer-hosted Vekrun Cloud is Enterprise, at custom pricing. No usage fees
 * of any kind: customers pay for their own workers and model usage.
 */
export const teamsPricing = { base: 199, included: 5, perExtra: 29, currency: 'USD' } as const;

/** Monthly Teams price in USD for a team of `developers` (at least 1). */
export const teamsMonthly = (developers: number): number => {
  const n = Math.max(1, Math.floor(developers));
  return teamsPricing.base + Math.max(0, n - teamsPricing.included) * teamsPricing.perExtra;
};

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/**
 * Where Vekrun Cloud, the coordination layer that connects an organization,
 * runs. Hosted by Vekrun comes with Teams; customer-hosted is Enterprise, at
 * custom pricing. Code and agent execution stay on the developers' machines
 * either way.
 */
export const teamsDeployments = [
  {
    key: 'hosted',
    name: 'Hosted by Vekrun',
    plan: 'Included in Teams',
    line: 'We run and manage Vekrun Cloud for you. Your developers sign in and they’re connected, with nothing to install, patch or keep online.',
  },
  {
    key: 'customer',
    name: 'Customer-hosted Vekrun Cloud',
    plan: 'Enterprise · custom pricing',
    line: 'We deploy Vekrun Cloud on your own infrastructure, for organizations whose security or compliance requirements call for it.',
  },
] as const;

/**
 * Three plans. Free is the individual engineering platform. Teams connects an
 * engineering organization on hosted Vekrun Cloud, at a fixed price with no
 * checkout. Enterprise adds customer-hosted Vekrun Cloud, at custom pricing.
 */
export const plans: Plan[] = [
  {
    key: 'free',
    name: 'Free',
    price: '$0',
    priceNote: 'forever',
    audience: 'For individual developers',
    summary: 'Your own AI engineering team. Free on your machine, with the full local-first engineering experience.',
    planned: false,
    features: [
      'AI Factory and Coordinator',
      'Multi-model Council',
      'Competitive Engineering',
      'Work Items and Git workflows',
      'Personal Engineering Memory',
      'Architecture Explorer and Time Machine',
      'Change Impact Intelligence',
      'Proof Packs and engineering verification',
      'Workflow Templates and PR automation',
      'Live Share',
      'Work Anywhere: run the Factory on your own VPS',
      'Local and external model connections',
      'CLI and MCP',
      'Community support',
    ],
    cta: { label: 'Request early access', href: '/download/' },
  },
  {
    key: 'teams',
    name: 'Teams',
    price: usd(teamsPricing.base),
    priceNote: `per month, includes ${teamsPricing.included} developers`,
    priceAlt: `USD. ${usd(teamsPricing.perExtra)} per month for each additional developer.`,
    audience: 'For engineering organizations',
    summary: 'Your entire engineering team, one shared intelligence. Managed Vekrun Cloud connects your developers, AI agents, knowledge and workflows.',
    planned: true,
    lead: 'Everything in Free, plus:',
    features: [
      'Connected AI Factories across every developer',
      'Cross-developer coordination, handoffs and dependencies',
      'Shared, verified Proof Packs',
      'Engineering safeguards and organization policies',
      'Shared Engineering Memory and organizational intelligence',
      'SSO and role-based access control',
      'Organization-wide engineering standards',
      'Managed Vekrun Cloud',
      'Shared worker pools on your servers',
      'Works with your Git and engineering workflows',
      'Email support',
    ],
    cta: { label: 'Register Teams interest', href: teamsInterestMailto },
    more: { label: 'Explore Vekrun Teams', href: '/teams/' },
  },
  {
    key: 'enterprise',
    name: 'Enterprise',
    price: 'Custom',
    priceNote: 'pricing',
    priceAlt: 'Shaped around your deployment and agreements.',
    audience: 'For organizations with their own infrastructure requirements',
    summary: 'Vekrun Cloud on your own infrastructure, deployed by Vekrun, with dedicated infrastructure, custom security requirements and tailored support.',
    planned: true,
    lead: 'Everything in Teams, plus:',
    features: [
      'Customer-hosted Vekrun Cloud',
      'Deployment by Vekrun, with your team',
      'Dedicated infrastructure',
      'Custom security requirements',
      'Tailored support agreements',
    ],
    cta: { label: 'Talk to us', href: enterpriseMailto },
    more: { label: 'How hosting works', href: '/teams/#hosting' },
  },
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
  { id: 'remember', label: 'Remember and collaborate' },
];
/** Anchors inside Product chapters. Older URLs point at these, so each must stay on the page. */
export const productSubAnchors = ['competitive', 'experiments', 'improvement-lab', 'council', 'architecture', 'production', 'voice', 'board', 'work-anywhere', 'environments', 'templates', 'tools', 'apps', 'stack', 'mobile', 'proof', 'high-assurance', 'browser', 'delivery', 'guardian', 'memory', 'collaborate', 'live-share', 'vekrun-to-vekrun', 'models'];

/** Sections of How It Works: the six stages, in order. */
export const howSections: { id: string; label: string }[] = [
  { id: 'describe', label: 'Describe' },
  { id: 'council', label: 'Plan and compare' },
  { id: 'factory', label: 'Build' },
  { id: 'verification', label: 'Verify' },
  { id: 'git', label: 'Deliver' },
  { id: 'remember', label: 'Remember' },
];
