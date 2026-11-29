/**
 * The comparison spending limit, simulated over the shared comparison: each
 * candidate records its known model spending evenly while it builds, then
 * optionally runs the workload (which records nothing). When the recorded
 * total reaches the limit, candidates still running are stopped; finished
 * ones keep their evidence. Calls with unknown prices are counted beside the
 * known total, never as $0. After the run, the decision priority picks from
 * the candidates that finished and qualified, with the recommendation rules:
 * differences within 10% are ties, duration never counts, run time only when
 * measured and spending only when both totals are known. Used for both the
 * page's markup and its replay.
 */
import { candidates, clearlyLess, lines, usd, type Candidate } from '@/data/competition';

export type Priority = 'balanced' | 'cost' | 'smallest';
export type Config = { count: 2 | 3; measure: boolean; limit: number; priority: Priority };
export type LaneState = { id: string; end: number; state: 'running' | 'done' | 'stopped' | 'idle'; at: number; spent: number };
/** Minutes of workload measurement after a candidate's build. */
export const MEASURE_MIN = 3;
/** The width of the timeline, in minutes. */
export const SPAN = 30;

export const picked = (count: 2 | 3): Candidate[] => candidates.slice(0, count);
const spentBy = (c: Candidate, t: number) => c.spend * Math.min(Math.max(t, 0), c.minutes) / c.minutes;

/** When the recorded total first reaches the limit, or null if it never does. */
export function stopTime(cfg: Config): number | null {
  const cs = picked(cfg.count);
  for (let t = 0; t <= SPAN; t += 0.05) {
    if (cs.reduce((s, c) => s + spentBy(c, t), 0) >= cfg.limit - 1e-9) return Math.round(t * 20) / 20;
  }
  return null;
}

/** Every lane and the recorded total at minute `t`. */
export function at(cfg: Config, t: number) {
  const stop = stopTime(cfg);
  const now = stop !== null ? Math.min(t, stop) : t;
  const lanes: LaneState[] = picked(cfg.count).map((c) => {
    const end = c.minutes + (cfg.measure ? MEASURE_MIN : 0);
    const state = t <= 0 ? 'idle' : stop !== null && t >= stop && end > stop ? 'stopped' : t >= end ? 'done' : 'running';
    return { id: c.id, end, state, at: Math.min(now, end), spent: spentBy(c, now) };
  });
  return { lanes, total: lanes.reduce((s, l) => s + l.spent, 0), stop };
}

/** The outcome in a sentence. */
export function summary(cfg: Config): string {
  const end = at(cfg, SPAN);
  const unpriced = picked(cfg.count).reduce((s, c) => s + c.unpriced, 0);
  const total = `${usd(end.total)} in known spending${unpriced ? `, plus ${unpriced} calls with unknown prices` : ''}`;
  if (end.stop === null) return `Every candidate finished with ${total}, within the ${usd(cfg.limit)} limit. Each has its evidence.`;
  const stopped = end.lanes.filter((l) => l.state === 'stopped').map((l) => l.id);
  const done = end.lanes.filter((l) => l.state === 'done').map((l) => l.id);
  const list = (ids: string[]) => ids.join(' and ');
  return `The limit was reached at ${Math.round(end.stop)} minutes. ${list(stopped)} ${stopped.length > 1 ? 'were' : 'was'} still running and stopped${done.length ? `; ${list(done)} had finished, and ${done.length > 1 ? 'their' : 'its'} evidence is kept` : ''}.`;
}

type Measure = { k: string; better: string; v: (c: Candidate) => number; when: (cfg: Config, a: Candidate, b: Candidate) => boolean };
const measures: Measure[] = [
  { k: 'size', better: 'smaller', v: lines, when: () => true },
  { k: 'callers', better: 'leaves fewer possible unresolved callers', v: (c) => c.unresolvedCallers, when: () => true },
  { k: 'p95', better: 'faster', v: (c) => c.p95, when: (cfg) => cfg.measure },
  { k: 'spend', better: 'cheaper', v: (c) => c.spend, when: (_, a, b) => !a.unpriced && !b.unpriced },
];
/** Where `a` is clearly better than `b`, under this configuration. */
const wins = (cfg: Config, a: Candidate, b: Candidate) => measures.filter((m) => m.when(cfg, a, b) && clearlyLess(m.v(a), m.v(b)));
const join = (w: string[]) => (w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)}` : w[0]!);

/** What the evidence supports once the run is over, from the candidates that finished and qualified. */
export function recommend(cfg: Config): string {
  const end = at(cfg, SPAN);
  const finished = picked(cfg.count).filter((c) => end.lanes.find((l) => l.id === c.id)!.state === 'done');
  const ok = finished.filter((c) => c.eligible);
  if (!ok.length) return finished.length
    ? `No recommendation: ${join(finished.map((c) => c.id))} finished but didn’t meet every required criterion.`
    : 'No recommendation: no candidate finished.';
  if (ok.length === 1) return `Recommended: ${ok[0]!.id}, the only finished candidate that met every required criterion.`;
  const [a, b] = ok as [Candidate, Candidate];
  if (cfg.priority === 'cost' && !a.unpriced && !b.unpriced) {
    const w = clearlyLess(a.spend, b.spend) ? [a, b] : clearlyLess(b.spend, a.spend) ? [b, a] : null;
    if (w) return `Recommended for lower cost: ${w[0]!.id}, clearly cheaper at ${usd(w[0]!.spend)} against ${usd(w[1]!.spend)}.`;
  }
  if (cfg.priority === 'smallest') {
    const w = clearlyLess(lines(a), lines(b)) ? [a, b] : clearlyLess(lines(b), lines(a)) ? [b, a] : null;
    if (w) return `Recommended for smaller changes: ${w[0]!.id}, ${lines(w[0]!)} lines against ${lines(w[1]!)}.`;
  }
  const wa = wins(cfg, a, b), wb = wins(cfg, b, a);
  if (wa.length && !wb.length) return `Recommended: ${a.id}, at least as good on everything and clearly ${join(wa.map((m) => m.better))}.`;
  if (wb.length && !wa.length) return `Recommended: ${b.id}, at least as good on everything and clearly ${join(wb.map((m) => m.better))}.`;
  if (!wa.length) return `No clear winner: ${a.id} and ${b.id} are within 10% on everything compared. The decision is yours.`;
  return `No clear winner: ${a.id} is clearly ${join(wa.map((m) => m.better))}; ${b.id} is clearly ${join(wb.map((m) => m.better))}. The decision is yours.`;
}
