/**
 * One Competitive Engineering comparison for the Competitive Engineering page:
 * preventing duplicate payment processing in the customer portal used across
 * the site. The hero, fair-comparison, execution, verification, scorecard,
 * workload, priorities, revision, spending and decision sections all show
 * this same comparison, so its criteria, candidates and evidence read the same
 * everywhere. Product's Competitive Engineering demo shares it too.
 *
 * Three materially different approaches start from one pinned revision and
 * one shared acceptance contract. B passes its own tests but fails two
 * required criteria, so it can't be recommended. A and C both qualify and
 * trade off: A is the clearly smaller change; C is clearly faster under the
 * workload and clearly cheaper to build. Balanced priorities recommend
 * neither, the cost priority C and the smallest-change priority A.
 *
 * The workload records one timing per successful repetition, the wall time
 * to process one burst of deliveries, and p50 and p95 are nearest-rank
 * quantiles of those timings, as the app computes them.
 */
import type { AgentId } from '@/data/factoryRun';

export const goal = 'Prevent duplicate payment processing';
export const request = 'Make sure a payment is never processed twice, even when the provider delivers the same event again or at the same moment.';
export const repo = 'acme/portal';
/** The commit every candidate starts from. */
export const base = 'e93d1c7';
export const comparisonRef = 'Comparison CE-14';

/** The shared acceptance contract, agreed before any candidate is built. Observable behaviour only. */
export const criteria = [
  { key: 'once', t: 'A payment event is processed only once', short: 'Processed once' },
  { key: 'concurrent', t: 'Concurrent deliveries cannot duplicate a charge', short: 'Concurrent duplicates' },
  { key: 'interrupted', t: 'Retries after interruption remain safe', short: 'Interrupted retries' },
  { key: 'existing', t: 'Existing payment behaviour is preserved', short: 'Existing behaviour' },
] as const;
export type CriterionKey = (typeof criteria)[number]['key'];

/** Measured only when you ask. They inform the comparison and never replace a required criterion. */
export const measurements = [
  { key: 'latency', t: 'Time per workload run, p50 and p95' },
  { key: 'invariant', t: 'Behaviour invariant' },
  { key: 'rollback', t: 'Rollback rehearsal' },
] as const;

export type CandidateId = 'A' | 'B' | 'C';
export type Candidate = {
  id: CandidateId;
  name: string;
  /** How the approach solves the problem, in one line. */
  how: string;
  /** What makes it materially different. */
  differs: string;
  agent: AgentId;
  branch: string;
  eligible: boolean;
  /** Required criteria: pass or fail, with the evidence behind each. */
  results: Record<CriterionKey, { ok: boolean; ev: string }>;
  /** The candidate's own test suite: passing tests alone are never verification. */
  tests: string;
  proof: string;
  files: number;
  added: number;
  removed: number;
  relationships: string;
  removedSymbols: number;
  unresolvedCallers: number;
  /** Known model spending in USD; `unpriced` calls have no known price and are never counted as free. */
  spend: number;
  unpriced: number;
  /** Execution duration in minutes. Shown for information; not a recommendation input. */
  minutes: number;
  /** Milliseconds per successful workload repetition, in the order they ran. */
  samples: number[];
  p50: number;
  p95: number;
  /** The behaviour invariant, rerun after the rollback rehearsal too. */
  invariant: { ok: boolean; v: string };
  rollback: string;
  /** The files this candidate changed, in its own workspace. */
  changes: string[];
};

/** The value at quantile `q` of `v`, by nearest rank, as the app computes p50 and p95. */
export const quantile = (v: number[], q: number) => {
  const s = [...v].sort((a, b) => a - b);
  return s[Math.min(Math.max(Math.ceil(q * s.length), 1), s.length) - 1]!;
};
const timed = (samples: number[]) => ({ samples, p50: quantile(samples, 0.5), p95: quantile(samples, 0.95) });
/** A timing in seconds, as displayed. */
export const secs = (ms: number) => `${(ms / 1000).toFixed(2)} s`;

export const candidates: Candidate[] = [
  {
    id: 'A', name: 'Database uniqueness', how: 'Enforce event uniqueness transactionally.', differs: 'A unique constraint on the provider’s event ID, checked in the charge’s own transaction.',
    agent: 'codex', branch: 'vekrun/ce-14-a', eligible: true,
    results: {
      once: { ok: true, ev: '500 replayed deliveries · each processed once' },
      concurrent: { ok: true, ev: '50 simultaneous duplicates · 1 charge' },
      interrupted: { ok: true, ev: 'Worker stopped mid-charge, retried · charged once' },
      existing: { ok: true, ev: 'Payment suite · 284 tests passing' },
    },
    tests: '284 tests passing', proof: 'Proof Pack · 4 of 4 criteria',
    files: 5, added: 142, removed: 18, relationships: '1 added', removedSymbols: 0, unresolvedCallers: 0,
    spend: 4.2, unpriced: 0, minutes: 18, ...timed([4818, 5265, 4856, 6230, 5357, 5102, 5188, 4943, 5148, 5800, 5219, 5648, 5530, 5414, 5030, 4987, 5058, 4908, 5180, 5910]),
    invariant: { ok: true, v: 'Valid payment amounts and invoice totals unchanged' }, rollback: 'Constraint removed on a copy · original path restored',
    changes: ['db/migrate/add_event_id_index.rb', 'app/models/payment_event.rb', 'app/jobs/charge_job.rb'],
  },
  {
    id: 'B', name: 'Distributed locking', how: 'Coordinate concurrent deliveries using a shared lock.', differs: 'A lock per event ID in a shared lock service, taken before the charge.',
    agent: 'claude-code', branch: 'vekrun/ce-14-b', eligible: false,
    results: {
      once: { ok: true, ev: '500 replayed deliveries · each processed once' },
      concurrent: { ok: false, ev: '50 simultaneous duplicates · 2 charges' },
      interrupted: { ok: false, ev: 'Lock expired while a worker stalled · charged twice' },
      existing: { ok: true, ev: 'Payment suite · 284 tests passing' },
    },
    tests: '284 tests passing', proof: 'Proof Pack · 2 of 4 criteria, failures recorded',
    files: 4, added: 118, removed: 9, relationships: '1 added · new lock dependency', removedSymbols: 0, unresolvedCallers: 0,
    spend: 2.1, unpriced: 3, minutes: 12, ...timed([5109, 4450, 4530, 5690, 4653, 4375, 4344, 4914, 4568, 4822, 5002, 4691, 4712, 5370, 5285, 4680, 4608, 4418, 4775, 4494]),
    invariant: { ok: true, v: 'Valid payment amounts and invoice totals unchanged' }, rollback: 'Lock removed on a copy · original path restored',
    changes: ['config/lock_service.yml', 'app/services/event_lock.rb', 'app/jobs/charge_job.rb'],
  },
  {
    id: 'C', name: 'Durable event ledger', how: 'Record processed events in persistent state.', differs: 'A ledger component records each event before processing and replays safely.',
    agent: 'vekrun', branch: 'vekrun/ce-14-c', eligible: true,
    results: {
      once: { ok: true, ev: '500 replayed deliveries · each processed once' },
      concurrent: { ok: true, ev: '50 simultaneous duplicates · 1 charge' },
      interrupted: { ok: true, ev: 'Worker stopped mid-charge, replayed · charged once' },
      existing: { ok: true, ev: 'Payment suite · 284 tests passing' },
    },
    tests: '291 tests passing', proof: 'Proof Pack · 4 of 4 criteria',
    files: 11, added: 396, removed: 41, relationships: '4 added · new Ledger component', removedSymbols: 1, unresolvedCallers: 0,
    spend: 2.9, unpriced: 0, minutes: 26, ...timed([4135, 4359, 4570, 4171, 4297, 4263, 4412, 4788, 4723, 4880, 4503, 4390, 4106, 4336, 4614, 4197, 4238, 4459, 4395, 5120]),
    invariant: { ok: true, v: 'Valid payment amounts and invoice totals unchanged' }, rollback: 'Ledger disabled on a copy · original path restored',
    changes: ['db/migrate/create_event_ledger.rb', 'app/ledger/event_ledger.rb', 'app/ledger/replayer.rb', 'app/jobs/charge_job.rb'],
  },
];
export const byId = (id: CandidateId) => candidates.find((c) => c.id === id)!;
export const passed = (c: Candidate) => criteria.filter((k) => c.results[k.key].ok).length;
export const lines = (c: Candidate) => c.added + c.removed;

/** The same workload run against the original revision and each candidate. */
export const workload = {
  title: 'Webhook burst with duplicates',
  setup: 'Replay 2,000 payment webhooks, 20% delivered twice, 50 at a time.',
  fixture: 'A synthetic copy of the payments tables: 25,000 customers and their invoices.',
  assumptions: 'One worker pool, the production database engine, network latency simulated at 5 ms.',
  /** Deliveries processed in each repetition: workload volume, not timing samples. */
  deliveries: 2000,
  /** Timed repetitions per revision, each recording one timing. The app runs at most 30. */
  runs: 20,
  repetitions: '20 timed repetitions per revision, each one burst of 2,000 deliveries',
  command: 'bin/bench webhooks --deliveries 2000 --duplicates 0.2 --concurrency 50 --repeat 20',
  invariant: 'Valid payment amounts and invoice totals stay exactly as they were.',
  rollback: 'Apply the change, undo it on the disposable copy, then rerun the payment suite and the invariant.',
  /** The original revision, timed the same way; the invariant holds there too. */
  original: timed([5978, 6420, 5747, 7111, 6068, 6206, 5905, 6444, 6545, 6137, 6917, 8202, 7812, 6293, 9140, 8510, 7422, 6368, 6695, 5850]),
};

/** The one revision round: B rebuilt fresh from the same commit with what round one established. */
export const revisionRound = {
  id: 'B2', from: 'B', name: 'Distributed locking, revised',
  finding: 'The lock expired while a worker stalled, so a second delivery charged again.',
  how: 'Takes the lock inside the charge’s transaction and rejects stale workers.',
  spend: 2.4, files: 6, added: 171, removed: 14,
  ...timed([4567, 4491, 5075, 4958, 4848, 5390, 5015, 4810, 4669, 4528, 4825, 4813, 4786, 5120, 4918, 4637, 4603, 4747, 4885, 4703]),
};

/** The comparison's spending limit in the configuration and revision sections. */
export const spendLimit = 12;
export const usd = (n: number) => `$${n.toFixed(2)}`;

/** Differences within 10% count as equal, so a tiny difference never decides a winner. */
export const clearlyLess = (a: number, b: number) => a < b && (b - a) / b > 0.1;
