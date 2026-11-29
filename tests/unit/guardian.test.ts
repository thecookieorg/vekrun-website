import { describe, expect, it } from 'vitest';
import { rev, repairs, rounds, maxRounds, findings, statuses, pulls, stateLabel, budget, ciFailure, actionsChecks, head } from '@/data/guardian';
import { revision as factoryRevision, pr } from '@/data/factoryRun';

describe('the PR Guardian scenario', () => {
  it('continues the AI Factory’s pull request from the revision it delivered', () => {
    expect(pr).toBe('#512');
    expect(rev.opened).toBe(factoryRevision);
    expect(ciFailure.on).toBe(rev.opened);
    expect(actionsChecks).toContain(ciFailure.check);
  });

  it('chains each repair onto the head it was verified against', () => {
    expect(repairs[0].base).toBe(rev.opened);
    expect(repairs[0].result).toBe(rev.ciFix);
    expect(repairs[1].base).toBe(repairs[0].result);
    expect(repairs[1].result).toBe(rev.reviewFix);
    expect(head).toBe(rev.reviewFix);
    expect(new Set(Object.values(rev)).size).toBe(Object.values(rev).length);
  });

  it('keeps Copilot rounds bounded and on the right revisions', () => {
    expect(rounds.length).toBeLessThanOrEqual(maxRounds);
    expect(rounds.map((r) => r.on)).toEqual([rev.ciFix, rev.reviewFix]);
  });

  it('has one finding of each kind, and only the defect is fixed', () => {
    expect(findings.map((f) => f.kind).sort()).toEqual(['defect', 'info', 'question', 'style', 'suggestion']);
    expect(findings.filter((f) => f.outcome === 'fixed').map((f) => f.kind)).toEqual(['defect']);
    expect(findings.find((f) => f.kind === 'info')!.outcome).toBe('open');
    // Only actionable defects and concrete suggestions become repair Work Items.
    expect(findings.filter((f) => f.repair).map((f) => f.kind)).toEqual(['defect', 'suggestion']);
    const q = findings.find((f) => f.kind === 'question')!;
    expect(q.outcome).toBe('open');
    expect(q.reply).toBeUndefined();
    expect(findings.find((f) => f.kind === 'suggestion')!.reply).toContain('No change made');
  });

  it('publishes the five vekrun statuses, each with evidence for the final head', () => {
    expect(statuses.map((s) => s.ctx)).toEqual(['vekrun/review', 'vekrun/verification', 'vekrun/policy', 'vekrun/security', 'vekrun/external-review']);
    for (const s of statuses.filter((x) => /b62f0d8/.test(x.ev))) expect(s.ev).toContain(head);
    // Policy is held while a required human review is outstanding.
    expect(statuses.filter((s) => 'held' in s).map((s) => s.ctx)).toEqual(['vekrun/policy']);
    expect(statuses.map((s) => s.ev).join(' ')).not.toMatch(/Copilot[^·]*\b(passed|approved)\b/);
  });

  it('shows every pull request state the overview supports', () => {
    const states = new Set(pulls.flatMap((p) => p.path));
    for (const s of Object.keys(stateLabel)) expect(states.has(s as never), s).toBe(true);
    expect(pulls.some((p) => !p.byVekrun)).toBe(true);
    expect(pulls.find((p) => p.n === 512)!.head).toBe(head);
  });

  it('adds the budget up, and the proposed call doesn’t fit the default limit', () => {
    const sum = budget.items.reduce((s, i) => s + i.usd, 0);
    expect(sum).toBeCloseTo(budget.recorded, 5);
    const remaining = budget.limit - budget.recorded - budget.reserved;
    expect(remaining).toBeCloseTo(5.6, 5);
    expect(budget.proposed.max).toBeGreaterThan(remaining);
    expect(budget.proposed.prSpent + budget.proposed.max).toBeLessThanOrEqual(budget.prLimit);
    expect(budget.proposed.max).toBeLessThanOrEqual(budget.proposed.wiLimit);
    expect(repairs[0].spend + repairs[1].spend + budget.items[0]!.usd).toBeCloseTo(budget.items.slice(0, 3).reduce((s, i) => s + i.usd, 0), 5);
  });
});
