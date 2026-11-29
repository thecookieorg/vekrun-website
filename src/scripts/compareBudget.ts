/**
 * The comparison spending limit, simulated over the shared comparison: each
 * candidate records its known model spending evenly while it builds, then
 * optionally runs the workload (which records nothing). When the recorded
 * total reaches the limit, candidates still running are stopped; finished
 * ones keep their evidence. Used for both the page's markup and its replay.
 */
import { candidates, type Candidate } from '@/data/competition';

export type Config = { count: 2 | 3; measure: boolean; limit: number };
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
  const total = `$${end.total.toFixed(2)}`;
  if (end.stop === null) return `Every candidate finished with ${total} recorded, within the $${cfg.limit.toFixed(2)} limit. Each has its evidence.`;
  const stopped = end.lanes.filter((l) => l.state === 'stopped').map((l) => l.id);
  const done = end.lanes.filter((l) => l.state === 'done').map((l) => l.id);
  const list = (ids: string[]) => ids.join(' and ');
  return `The limit was reached at ${Math.round(end.stop)} minutes. ${list(stopped)} ${stopped.length > 1 ? 'were' : 'was'} still running and stopped${done.length ? `; ${list(done)} had finished, and ${done.length > 1 ? 'their' : 'its'} evidence is kept` : ''}.`;
}
