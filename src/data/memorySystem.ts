/**
 * One representative system for the Engineering Memory page: the customer
 * portal used across the site, with its clients, services, data, tests and
 * the engineering records linked to them. The perspectives, change impact and
 * context sections all draw this same graph, so the architecture stays put
 * while the question changes.
 *
 * Coordinates: `x`/`y` on a 1000 × 500 canvas for wide screens, `mx`/`my` on
 * a 400 × 690 canvas for phones (two columns).
 */
export type Kind = 'client' | 'service' | 'data' | 'test' | 'decision' | 'learning' | 'outcome';
export type Rel = 'source' | 'convention' | 'inferred' | 'unresolved' | 'record';

export interface SysNode { id: string; t: string; k: Kind; x: number; y: number; mx: number; my: number; path?: string }
export interface SysEdge { a: string; b: string; r: Rel; why: string }

export const kindLabel: Record<Kind, string> = {
  client: 'Client', service: 'Service', data: 'Data', test: 'Tests', decision: 'Decision', learning: 'Verified learning', outcome: 'Work Item',
};

const col = [102, 298];
const row = (i: number) => 48 + i * 98;
export const sysNodes: SysNode[] = [
  { id: 'web', t: 'Web app', k: 'client', x: 190, y: 50, mx: col[0]!, my: row(0), path: 'web/' },
  { id: 'mobile', t: 'Mobile app', k: 'client', x: 420, y: 50, mx: col[1]!, my: row(0), path: 'mobile/' },
  { id: 'api', t: 'API', k: 'service', x: 305, y: 170, mx: col[0]!, my: row(1), path: 'app/controllers/api/' },
  { id: 'webhooks', t: 'Payment webhooks', k: 'service', x: 690, y: 170, mx: col[1]!, my: row(1), path: 'billing/webhooks/' },
  { id: 'auth', t: 'Authentication', k: 'service', x: 95, y: 290, mx: col[0]!, my: row(2), path: 'accounts/auth/' },
  { id: 'billing', t: 'BillingService', k: 'service', x: 420, y: 290, mx: col[1]!, my: row(2), path: 'billing/billing_service.rb' },
  { id: 'jobs', t: 'Job queue', k: 'service', x: 690, y: 290, mx: col[0]!, my: row(3), path: 'jobs/' },
  { id: 'invoices', t: 'Invoices', k: 'service', x: 470, y: 410, mx: col[1]!, my: row(3), path: 'billing/invoices/' },
  { id: 'db', t: 'Database', k: 'data', x: 280, y: 410, mx: col[0]!, my: row(4), path: 'db/schema.rb' },
  { id: 'tbill', t: 'Billing tests', k: 'test', x: 690, y: 410, mx: col[1]!, my: row(4), path: 'spec/billing/' },
  { id: 'tauth', t: 'Auth tests', k: 'test', x: 95, y: 410, mx: col[0]!, my: row(5), path: 'spec/accounts/' },
  { id: 'dec', t: 'Billing owns its data', k: 'decision', x: 905, y: 50, mx: col[1]!, my: row(5), path: 'ADR-012' },
  { id: 'learn', t: 'Idempotent webhooks', k: 'learning', x: 905, y: 170, mx: col[0]!, my: row(6), path: 'WI-142' },
  { id: 'wi', t: 'Annual billing', k: 'outcome', x: 905, y: 290, mx: col[1]!, my: row(6), path: 'WI-214' },
];

export const sysEdges: SysEdge[] = [
  { a: 'web', b: 'api', r: 'source', why: 'web/src/api/client.ts:14 calls /api/v1/billing' },
  { a: 'mobile', b: 'api', r: 'source', why: 'mobile/src/api.ts:9 calls /api/v1/billing' },
  { a: 'api', b: 'auth', r: 'source', why: 'api/base_controller.rb:6 authenticates every request' },
  { a: 'api', b: 'billing', r: 'source', why: 'api/billing_controller.rb:22 calls BillingService.change_plan' },
  { a: 'webhooks', b: 'billing', r: 'convention', why: 'Route convention: POST /webhooks/payments maps to WebhooksController' },
  { a: 'webhooks', b: 'jobs', r: 'source', why: 'webhooks_controller.rb:31 enqueues PaymentEventJob' },
  { a: 'billing', b: 'db', r: 'source', why: 'billing_service.rb:48 writes subscriptions' },
  { a: 'billing', b: 'invoices', r: 'source', why: 'billing_service.rb:63 calls Invoices.issue' },
  { a: 'jobs', b: 'invoices', r: 'inferred', why: 'RenewalJob is looked up by name at runtime; inferred from its queue name' },
  { a: 'auth', b: 'db', r: 'source', why: 'auth/session.rb:12 reads users' },
  { a: 'mobile', b: 'invoices', r: 'unresolved', why: 'A dynamic call in mobile/src/receipts.ts:40 may reach invoices; not resolved' },
  { a: 'tbill', b: 'billing', r: 'source', why: 'spec/billing/billing_service_spec.rb covers change_plan' },
  { a: 'tbill', b: 'invoices', r: 'source', why: 'spec/billing/invoices_spec.rb covers issue and renew' },
  { a: 'tauth', b: 'auth', r: 'source', why: 'spec/accounts/auth_spec.rb covers sessions' },
  { a: 'dec', b: 'billing', r: 'record', why: 'ADR-012 applies to billing/ at a41c9e2' },
  { a: 'learn', b: 'webhooks', r: 'record', why: 'Verified learning from WI-142, linked to webhooks_controller.rb' },
  { a: 'wi', b: 'billing', r: 'record', why: 'WI-214 changed billing_service.rb and invoices/renew.rb' },
];

export const relLabel: Record<Rel, string> = {
  source: 'Confirmed in source', convention: 'Framework convention', inferred: 'Inferred', unresolved: 'Possible unresolved caller', record: 'Engineering record',
};

export const sysNode = (id: string) => sysNodes.find((n) => n.id === id)!;
export const edgeKey = (e: SysEdge) => `${e.a}>${e.b}`;

/** What a change to a component could reach, following dependants outward, in waves. */
export function impactWaves(start: string): string[][] {
  const seen = new Set([start]);
  const waves: string[][] = [[start]];
  for (;;) {
    const next: string[] = [];
    for (const id of waves[waves.length - 1]!) {
      for (const e of sysEdges) {
        // Something that depends on `id` (an edge into it), or a test or record attached to it.
        const other = e.b === id ? e.a : null;
        if (other && !seen.has(other)) { seen.add(other); next.push(other); }
      }
    }
    if (!next.length) return waves;
    waves.push(next);
  }
}
