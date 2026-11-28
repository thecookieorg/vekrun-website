/**
 * One engineering run for the AI Factory page: adding team billing with
 * per-seat subscriptions, invoices and permissions to the customer portal used
 * across the site. The hero, adaptive planning, Council, Factory Map,
 * verification, resume and delivery sections all tell this same run, so its
 * requirements, Work Items, the failure verification finds and the repair that
 * fixes it read the same everywhere. Product's Factory demos share it too.
 *
 * The Council raises the concurrent-invite race; it becomes the second
 * acceptance criterion; the first implementation passes its tests but misses
 * it; independent verification catches it and Seat permissions is repaired.
 */
export const request = 'Add team billing with per-seat subscriptions, invoices and permissions.';
export const repo = 'acme/portal';
export const pr = '#512';
export const branch = 'vekrun/team-billing';
/** The revision first verified, where the seat limit failed, and the repaired revision delivered. */
export const firstRevision = 'c58e1b4';
export const revision = 'a41c9e2';

/** The agreed acceptance criteria. `seat` is the one verification first finds unmet. */
export const criteria = [
  { key: 'manage', t: 'Owners and admins can add and remove seats', ev: 'Browser run · 4 screenshots' },
  { key: 'seat', t: 'Invites stop at the seat limit, even when sent at once', ev: 'Concurrency test · 20 parallel invites' },
  { key: 'invoices', t: 'Invoices list every seat change', ev: 'Request test · invoices_test.rb:58' },
  { key: 'prorate', t: 'Annual plans prorate correctly', ev: 'Unit tests · 9 proration cases' },
  { key: 'access', t: 'Only owners and admins see billing', ev: 'Request tests · 3 roles rejected' },
  { key: 'existing', t: 'Existing subscriptions are unchanged', ev: 'Regression suite · 412 tests' },
] as const;

export type AgentId = 'vekrun' | 'codex' | 'claude-code';
export const agents: Record<AgentId, { name: string; mono: string }> = {
  vekrun: { name: 'Vekrun agent', mono: 'Vk' },
  codex: { name: 'Codex', mono: 'Cx' },
  'claude-code': { name: 'Claude Code', mono: 'CC' },
};

/**
 * The Work Items, shared with Product's Factory Map, Git delivery and spending
 * demos. `plan` is the check agreed before work starts, `result` what the
 * first implementation reported and `checks` the final result.
 */
export const workItems = [
  { id: 'wi1', plan: 'Unit and request tests for subscriptions and seats', result: '31 tests passing', n: 'WI-1', t: 'Billing API', agent: 'vekrun' as AgentId, after: [] as string[], goal: 'Subscriptions, seats and plan changes behind one API.', files: ['app/models/subscription.rb', 'app/controllers/billing_controller.rb', 'test/models/subscription_test.rb'], checks: '31 tests, all passing' },
  { id: 'wi2', plan: 'Migrate and roll back on a copy of the data', result: 'Rollback rehearsed on a copy', n: 'WI-2', t: 'Database migration', agent: 'codex' as AgentId, after: [] as string[], goal: 'Seats and invoice lines in the schema, reversibly.', files: ['db/migrate/20261128_add_team_billing.rb', 'db/schema.rb'], checks: 'Rollback rehearsed on a copy' },
  { id: 'wi3', plan: 'Browser checks at 3 screen sizes', result: 'Checked at 3 screen sizes', n: 'WI-3', t: 'Team settings UI', agent: 'vekrun' as AgentId, after: ['wi1', 'wi2'], goal: 'Billing settings where owners manage seats and invoices.', files: ['app/views/teams/billing/show.html.erb', 'app/javascript/controllers/seats_controller.js'], checks: 'Browser checked at 3 screen sizes' },
  { id: 'wi4', plan: 'Policy tests and the seat limit', result: '12 tests passing', n: 'WI-4', t: 'Seat permissions', agent: 'claude-code' as AgentId, after: [] as string[], goal: 'Roles decide who manages billing; invites respect the seat limit.', files: ['app/policies/team_policy.rb', 'app/controllers/invites_controller.rb', 'test/integration/seat_limit_test.rb'], checks: '13 tests, 1 added by the repair' },
];
export const wiById = (id: string) => workItems.find((w) => w.id === id)!;
