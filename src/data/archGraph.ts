/**
 * The representative system behind the Product page's architecture graphs: a
 * customer portal with clients, services, data and tests, as it grew over
 * four revisions. Positions are fixed (in a 1000 × 460 box) so the graph never
 * reshuffles between revisions. `since` is the first revision a part exists
 * at, and `until` the revision it's gone by; an edge "a → b" means a depends on b, and `src` is where that
 * relationship is found in the code.
 */
export type Cluster = 'client' | 'service' | 'data' | 'test';
export type ArchNode = { id: string; t: string; c: Cluster; x: number; y: number; since: number; until?: number; file: string; code: string[] };
export type ArchEdge = { a: string; b: string; since: number; until?: number; src: string; inferred?: boolean };

export const revisions = [
  { sha: '2f07b1d', when: 'March', t: 'The first release', note: 'A web app on an API gateway, with orders and their database.', decision: 'Start as one deployable service behind a gateway.', evidence: 'Initial architecture decision · request tests pass' },
  { sha: '7d0b3f1', when: 'June', t: 'Billing arrives', note: 'A billing service with its own database, sign-in through a new auth service, and billing tests.', decision: 'Billing owns its own data; orders never write to it.', evidence: 'Council decision · 52 billing tests' },
  { sha: 'c93e4aa', when: 'September', t: 'Mobile and events', note: 'A mobile app joins, and services publish to an event queue instead of calling each other.', decision: 'Publish order and billing events to a queue.', evidence: 'Competitive Engineering: queue beat direct calls on failure recovery' },
  { sha: 'a41c9e2', when: 'Today', t: 'Team billing', note: 'An admin portal for team billing, covered by an end-to-end checkout test.', decision: 'Idempotency key on every charge.', evidence: 'Duplicate-delivery test passed · Proof Pack on a41c9e2' },
] as const;
export const today = revisions.length - 1;

export const clusters: { c: Cluster; t: string; x: number; y: number; w: number; h: number }[] = [
  { c: 'client', t: 'Clients', x: 30, y: 30, w: 190, h: 330 },
  { c: 'service', t: 'Services', x: 290, y: 30, w: 420, h: 330 },
  { c: 'data', t: 'Data', x: 770, y: 30, w: 200, h: 330 },
  { c: 'test', t: 'Tests', x: 180, y: 380, w: 400, h: 70 },
];

export const nodes: ArchNode[] = [
  { id: 'web', t: 'Web app', c: 'client', x: 125, y: 100, since: 0, file: 'web/src/pages/checkout.tsx', code: ['const order = await api.post("/checkout", cart)', 'if (order.requiresPayment) redirect(order.payUrl)'] },
  { id: 'mobile', t: 'Mobile app', c: 'client', x: 125, y: 200, since: 2, file: 'mobile/app/checkout.tsx', code: ['const res = await client.checkout(cart)', 'track("checkout_started", res.id)'] },
  { id: 'admin', t: 'Admin portal', c: 'client', x: 125, y: 300, since: 3, file: 'admin/src/routes/billing.tsx', code: ['const seats = await api.get("/teams/:id/seats")', 'await api.post("/teams/:id/invoices")'] },
  { id: 'gw', t: 'API gateway', c: 'service', x: 370, y: 200, since: 0, file: 'gateway/routes.rb', code: ['post "/checkout", to: "orders#create"', 'post "/teams/:id/invoices", to: "billing#invoice"'] },
  { id: 'orders', t: 'Orders service', c: 'service', x: 590, y: 95, since: 0, file: 'orders/app/services/checkout.rb', code: ['order = Order.create!(cart.to_order)', 'Events.publish("order.created", order)'] },
  { id: 'billing', t: 'Billing service', c: 'service', x: 590, y: 200, since: 1, file: 'billing/app/services/charge.rb', code: ['key = Idempotency.key_for(invoice)', 'Charge.create_once!(key:, amount: invoice.total)'] },
  { id: 'auth', t: 'Auth service', c: 'service', x: 590, y: 305, since: 1, file: 'auth/app/policies/team_policy.rb', code: ['def manage_billing? = user.role.in?(%w[owner admin])'] },
  { id: 'cron', t: 'Nightly billing job', c: 'service', x: 370, y: 320, since: 1, until: 2, file: 'billing/lib/tasks/nightly.rake', code: ['task invoice_all: :environment do', '  Team.find_each { |t| Billing.invoice(t) }'] },
  { id: 'odb', t: 'Orders database', c: 'data', x: 870, y: 95, since: 0, file: 'orders/db/schema.rb', code: ['create_table "orders" do |t|', '  t.references :customer, null: false'] },
  { id: 'bdb', t: 'Billing database', c: 'data', x: 870, y: 200, since: 1, file: 'billing/db/schema.rb', code: ['create_table "charges" do |t|', '  t.string :idempotency_key, index: { unique: true }'] },
  { id: 'queue', t: 'Event queue', c: 'data', x: 870, y: 305, since: 2, file: 'config/events.yml', code: ['order.created: [billing, notifications]', 'invoice.paid: [orders]'] },
  { id: 'tbill', t: 'Billing tests', c: 'test', x: 320, y: 415, since: 1, file: 'billing/test/charge_test.rb', code: ['test "a duplicate delivery charges once" do', '  2.times { deliver(webhook) }; assert_equal 1, Charge.count'] },
  { id: 'te2e', t: 'Order flow end-to-end', c: 'test', x: 480, y: 415, since: 3, file: 'e2e/checkout.spec.ts', code: ['await page.getByRole("button", { name: "Pay" }).click()', 'await expect(page.getByText("Order confirmed")).toBeVisible()'] },
];

export const edges: ArchEdge[] = [
  { a: 'web', b: 'gw', since: 0, src: 'web/src/lib/api.ts:12' },
  { a: 'mobile', b: 'gw', since: 2, src: 'mobile/app/lib/client.ts:8' },
  { a: 'admin', b: 'gw', since: 3, src: 'admin/src/lib/api.ts:5' },
  { a: 'gw', b: 'orders', since: 0, src: 'gateway/routes.rb:4' },
  { a: 'gw', b: 'billing', since: 1, src: 'gateway/routes.rb:9' },
  { a: 'gw', b: 'auth', since: 1, src: 'gateway/middleware/session.rb:3' },
  { a: 'orders', b: 'odb', since: 0, src: 'orders/app/models/order.rb:1' },
  { a: 'orders', b: 'queue', since: 2, src: 'orders/app/services/checkout.rb:31' },
  { a: 'billing', b: 'bdb', since: 1, src: 'billing/app/models/charge.rb:1' },
  { a: 'billing', b: 'queue', since: 2, src: 'billing/app/jobs/invoice_paid.rb:6' },
  { a: 'billing', b: 'auth', since: 1, src: 'billing/app/controllers/invoices_controller.rb:14' },
  { a: 'orders', b: 'billing', since: 1, src: 'orders/app/services/checkout.rb:58', inferred: true },
  { a: 'cron', b: 'billing', since: 1, until: 2, src: 'billing/lib/tasks/nightly.rake:2' },
  { a: 'tbill', b: 'billing', since: 1, src: 'billing/test/charge_test.rb:1' },
  { a: 'te2e', b: 'web', since: 3, src: 'e2e/checkout.spec.ts:1' },
  { a: 'te2e', b: 'gw', since: 3, src: 'e2e/checkout.spec.ts:1' },
];

export const nodeById = (id: string) => nodes.find((n) => n.id === id)!;

/** Whether a part or relationship exists at revision `rev`. */
export const alive = (x: { since: number; until?: number }, rev: number) => x.since <= rev && (x.until === undefined || rev < x.until);

/** Everything that depends on `id`, directly or not, at revision `rev`: what a change to it can affect. */
export function impactOf(id: string, rev: number = today): string[] {
  const live = new Set(nodes.filter((n) => alive(n, rev)).map((n) => n.id));
  const out = new Set<string>();
  const walk = (x: string) => {
    for (const e of edges) if (e.b === x && alive(e, rev) && live.has(e.a) && !out.has(e.a)) { out.add(e.a); walk(e.a); }
  };
  walk(id);
  return [...out];
}
