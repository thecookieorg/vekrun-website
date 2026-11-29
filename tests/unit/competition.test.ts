import { describe, expect, it } from 'vitest';
import { candidates, byId, quantile, workload, revisionRound, lines, clearlyLess } from '@/data/competition';
import { at, summary, recommend, SPAN, type Config } from '@/scripts/compareBudget';

const cfg = (o: Partial<Config> = {}): Config => ({ count: 3, measure: true, limit: 12, priority: 'balanced', ...o });

describe('competition workload timings', () => {
  it('records one timing per repetition, and derives p50 and p95 by nearest rank', () => {
    expect(quantile([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 0.5)).toBe(50);
    expect(quantile([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 0.95)).toBe(100);
    expect(quantile([7], 0.95)).toBe(7);
    expect(workload.runs).toBeLessThanOrEqual(30);
    for (const r of [...candidates, workload.original, revisionRound]) {
      expect(r.samples).toHaveLength(workload.runs);
      expect(r.p50).toBe(quantile(r.samples, 0.5));
      expect(r.p95).toBe(quantile(r.samples, 0.95));
    }
    // Volume is not a sample count.
    expect(workload.deliveries).toBe(2000);
    expect(workload.repetitions).not.toMatch(/samples/);
  });

  it('keeps an invariant that holds at the original and in every candidate, so rollback can be demonstrated', () => {
    for (const c of candidates) expect(c.invariant.ok, c.id).toBe(true);
    expect(workload.invariant).not.toMatch(/charged at most once/);
    expect(workload.rollback).toMatch(/invariant/);
  });

  it('keeps the A and C trade-off and the approved spending figures', () => {
    const [A, C] = [byId('A'), byId('C')];
    expect([A.spend, C.spend]).toEqual([4.2, 2.9]);
    expect(clearlyLess(lines(A), lines(C))).toBe(true);
    expect(clearlyLess(C.p95, A.p95)).toBe(true);
    expect(clearlyLess(C.spend, A.spend)).toBe(true);
    expect(byId('B').eligible).toBe(false);
  });
});

describe('comparison spending and priority', () => {
  it('reports unknown prices beside the known total, never as $0', () => {
    expect(summary(cfg())).toBe('Every candidate finished with $9.20 in known spending, plus 3 calls with unknown prices, within the $12.00 limit. Each has its evidence.');
  });

  it('stops running candidates at the limit and keeps finished evidence', () => {
    const end = at(cfg({ limit: 8 }), SPAN);
    expect(end.lanes.map((l) => [l.id, l.state])).toEqual([['A', 'stopped'], ['B', 'done'], ['C', 'stopped']]);
    expect(recommend(cfg({ limit: 8 }))).toMatch(/^No recommendation: B finished but didn’t meet every required criterion/);
  });

  it('recommends from the candidates that finished and qualified, by priority', () => {
    expect(recommend(cfg())).toMatch(/^No clear winner: A is clearly smaller; C is clearly faster and cheaper/);
    expect(recommend(cfg({ priority: 'cost' }))).toBe('Recommended for lower cost: C, clearly cheaper at $2.90 against $4.20.');
    expect(recommend(cfg({ priority: 'smallest' }))).toBe('Recommended for smaller changes: A, 160 lines against 437.');
    expect(recommend(cfg({ measure: false }))).toMatch(/^No clear winner: A is clearly smaller; C is clearly cheaper/);
    for (const priority of ['balanced', 'cost', 'smallest'] as const) expect(recommend(cfg({ count: 2, priority }))).toMatch(/^Recommended: A, the only finished candidate/);
  });
});
