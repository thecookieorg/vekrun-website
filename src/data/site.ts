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
    summary: 'Vekrun is proprietary software. Vekrun Free costs nothing for individual developers. Vekrun Teams connects an engineering organization on Vekrun’s infrastructure; Vekrun Custom runs it on the organization’s own.',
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
 * Vekrun Custom: deployment on the customer's infrastructure or an agreed
 * managed environment, company identity, governance, onboarding, support and
 * model work, set out in an agreement. Same inbox, same rules.
 */
export const customMailto = mailto(
  'Vekrun Custom',
  [
    'I’d like to talk about Vekrun Custom. I can unsubscribe by replying "unsubscribe".',
    '',
    'Number of developers:',
    'Where Vekrun should run (our infrastructure or a managed deployment):',
    'Identity, security, model or support requirements:',
  ].join('\n'),
);

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

/**
 * Where Teams runs: hosted by Vekrun, or with Vekrun Custom on
 * the customer's. Code and agent execution stay on the developers' machines
 * either way.
 */
export const teamsDeployments = [
  {
    key: 'hosted',
    name: 'Hosted by Vekrun',
    plan: '$49 a month, billed annually',
    line: 'We manage the platform. Your team focuses on building software.',
    points: ['Managed infrastructure', 'Automatic platform updates', 'No server maintenance', 'Shared organizational intelligence'],
  },
  {
    key: 'customer',
    name: 'Your infrastructure',
    plan: 'With Vekrun Custom',
    line: 'Run Vekrun on your own infrastructure, inside your security perimeter.',
    points: ['Your infrastructure and data', 'Your network and access policies', 'Installed and configured with you', 'Agreed updates, backups and support'],
  },
] as const;

/**
 * Three ways to buy, per organization, in USD. Free is the desktop app, the
 * CLI, the VS Code extension, MCP for agents and every local workflow. Vekrun
 * Teams is one price per organization, billed annually, hosted by us, with a money-back guarantee on the
 * first year. Vekrun Custom is an agreement: the customer's infrastructure or
 * an agreed managed deployment, company identity, governance, support and
 * model work. Managed remote execution and model usage are billed separately.
 */
export type PricingTier = {
  key: 'free' | 'teams' | 'custom';
  name: string;
  /** Monthly price in USD; `null` is set by agreement. */
  monthly: number | null;
  /** What is charged up front each year; `null` where there is no annual charge. */
  annual: number | null;
  who: string;
  line: string;
};

export const pricingTiers: PricingTier[] = [
  { key: 'free', name: 'Vekrun Free', monthly: 0, annual: null, who: 'For individual developers', line: 'The desktop app, the CLI, the VS Code extension and MCP for your agents, with every local engineering workflow and the models you choose.' },
  { key: 'teams', name: 'Vekrun Teams', monthly: 49, annual: 588, who: 'For your organization', line: 'Your developers keep working on their own Macs. We host the shared memory and administration that connect them.' },
  { key: 'custom', name: 'Vekrun Custom', monthly: null, annual: null, who: 'For your infrastructure and requirements', line: 'Deploy Vekrun with the identity, infrastructure and operating controls your company requires.' },
];

export const tier = (k: PricingTier['key']) => pricingTiers.find((t) => t.key === k)!;

/** Days after purchase in which the first annual Vekrun Teams subscription can be refunded in full. */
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
