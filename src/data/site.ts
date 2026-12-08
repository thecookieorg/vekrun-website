/**
 * Single source of truth for positioning, navigation, packages and pricing.
 * Components import from here so every page states the same facts.
 */

export const site = {
  name: 'Vekrun',
  domain: 'vekrunapp.com',
  url: 'https://vekrunapp.com',
  headline: 'Hand off the coding. Keep the final say.',
  subheading: 'Give Vekrun a change you want in your app. Your AI builds it on a separate branch. You get a working preview and test results to review before you merge.',
  description: 'Use your own AI to build a change in your repository. Try the result, see which checks passed or failed, and decide whether to merge.',
  licence: {
    model: 'Proprietary',
    summary: 'Vekrun is proprietary software. The Individual license is free. Organizations can register interest in Vekrun Teams.',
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
    'What we want to try:',
  ].join('\n'),
);

export const individualPlan = {
  name: 'Individual',
  price: '$0',
  access: 'Free individual early access',
} as const;

/** Proposed monthly prices in USD for the whole organization. */
export const organizationPlans = [
  { name: 'Tiny', teamSize: 'Up to 5 people', monthlyPrice: '$49' },
  { name: 'Big', teamSize: '6–25 people', monthlyPrice: '$149' },
  { name: 'Massive', teamSize: '26+ people', monthlyPrice: '$999' },
] as const;

export const cloudPricing = {
  name: 'Vekrun Cloud',
  billing: 'Pay as you go',
  description: 'We’re planning optional cloud computing for running work remotely and hosting apps. Cloud usage would be billed separately from your Vekrun plan.',
} as const;

export type NavItem = { label: string; href: string };

export const primaryNav: NavItem[] = [
  { label: 'How it works', href: '/product/' },
  { label: 'Pricing', href: '/pricing/' },
];

export const personalCta: NavItem = { label: 'Request early access', href: '/download/' };
export const primaryCta = personalCta;
export const pricingCta: NavItem = { label: 'See pricing', href: '/pricing/' };

export const footerColumns: { title: string; items: NavItem[] }[] = [
  {
    title: 'Explore',
    items: [
      { label: 'Product guides', href: '/product/#guides' },
      { label: 'For teams', href: '/teams/' },
      { label: 'Pricing', href: '/pricing/' },
    ],
  },
  {
    title: 'Support',
    items: [
      { label: 'Contact', href: '/contact/' },
      { label: 'Security', href: '/security/' },
      { label: 'Report abuse', href: '/abuse/' },
      { label: 'Privacy', href: '/privacy/' },
      { label: 'Licence', href: '/license/' },
    ],
  },
];

/** Sections of the Product page, used for its in-page index and for redirects. */
export const productSections: { id: string; label: string }[] = [
  { id: 'explore', label: 'Explore' },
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
