/**
 * A tiny runtime for scripted product demonstrations.
 *
 * A demo is a list of steps with a time offset. The runtime plays them when the
 * root scrolls into view, exposes play / pause / replay, and under reduced
 * motion (or when asked) jumps straight to the final state. Every demo is
 * markup first: the final state must be readable with the script disabled.
 */
export type Step = { t: number; run: () => void };

export interface SequenceOptions {
  /** Start automatically when 35% of the root is visible. Default true. */
  autoplay?: boolean;
  /** Loop after this many ms of rest at the end. Omit for no loop. */
  loopAfter?: number;
  /** Called before every (re)start so the demo can reset its DOM. */
  reset: () => void;
  /** Called after a reduced-motion jump to the end. Optional. */
  onFinish?: () => void;
}

export interface Sequence {
  play(): void;
  pause(): void;
  replay(): void;
  finish(): void;
  /** Show the state after step `n` and hold there; Play continues from it. */
  seek(n: number): void;
  readonly playing: boolean;
}

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createSequence(root: HTMLElement, steps: Step[], opts: SequenceOptions): Sequence {
  const ordered = [...steps].sort((a, b) => a.t - b.t);
  const total = ordered.length ? ordered[ordered.length - 1]!.t : 0;
  let index = 0;
  let elapsed = 0;
  let startedAt = 0;
  let timer: number | null = null;
  let playing = false;
  let finished = false;
  // Playback only runs while the root is on screen in a visible tab, and a
  // visitor's pause holds until they press play or replay again.
  let inView = !('IntersectionObserver' in window);
  let userPaused = false;
  let loopDue = false;
  let started = false;
  const canRun = () => inView && !document.hidden && !userPaused;

  const setState = (s: 'idle' | 'playing' | 'paused' | 'done') => { root.dataset.demo = s; };
  const clear = () => { if (timer !== null) { clearTimeout(timer); timer = null; } };

  const schedule = () => {
    clear();
    if (index >= ordered.length) {
      playing = false; finished = true; setState('done'); opts.onFinish?.();
      // A loop waits for its rest, then only restarts where someone can see it.
      if (opts.loopAfter) timer = window.setTimeout(() => { timer = null; if (canRun()) replay(); else loopDue = true; }, opts.loopAfter);
      return;
    }
    const next = ordered[index]!;
    const wait = Math.max(0, next.t - (elapsed + (performance.now() - startedAt)));
    timer = window.setTimeout(() => {
      while (index < ordered.length && ordered[index]!.t <= elapsed + (performance.now() - startedAt) + 1) {
        ordered[index]!.run(); index++;
      }
      schedule();
    }, wait);
  };

  const start = () => {
    if (playing) return;
    if (reducedMotion()) { finish(); return; }
    if (finished) { opts.reset(); index = 0; elapsed = 0; finished = false; }
    started = true; loopDue = false;
    playing = true; startedAt = performance.now(); setState('playing'); schedule();
  };
  const hold = () => {
    if (!playing) return;
    elapsed += performance.now() - startedAt; playing = false; setState('paused'); clear();
  };
  const restart = () => {
    clear();
    if (reducedMotion()) { finish(); return; }
    playing = false; finished = false; loopDue = false; index = 0; elapsed = 0;
    opts.reset(); start();
  };
  const finish = () => {
    clear(); loopDue = false;
    // Marked done first, so anything that tweens jumps straight to its end.
    playing = false; setState('done');
    opts.reset(); ordered.forEach((s) => s.run()); index = ordered.length; elapsed = total;
    finished = true; setState('done'); opts.onFinish?.();
  };

  const seek = (n: number) => {
    clear(); loopDue = false; playing = false; userPaused = true; started = true;
    const last = Math.max(0, Math.min(n, ordered.length - 1));
    finished = last >= ordered.length - 1;
    // Set first, so anything that tweens holds (paused) or jumps to its end (done).
    setState(finished ? 'done' : 'paused');
    opts.reset();
    for (index = 0; index <= last; index++) ordered[index]!.run();
    elapsed = ordered[last]?.t ?? 0;
    if (finished) opts.onFinish?.();
  };

  // The public controls are a visitor taking charge: a pause holds until they resume.
  const play = () => { userPaused = false; start(); };
  const pause = () => { userPaused = true; hold(); };
  const replay = () => { userPaused = false; restart(); };

  // Controls inside the root, if present.
  root.querySelector<HTMLElement>('[data-demo-play]')?.addEventListener('click', () => (playing ? pause() : play()));
  root.querySelector<HTMLElement>('[data-demo-replay]')?.addEventListener('click', replay);

  // Resume (or run a loop that came due) when the demo can be seen again.
  const wake = () => {
    if (!canRun()) return;
    if (loopDue) restart();
    else if (started && !finished && !playing) start();
  };
  document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); else wake(); });

  // The markup carries the final state, so its height is the height to reserve.
  // Reserving it before reset() clears the content means playing never shifts the page.
  const reserve = root.offsetHeight;
  if (reserve > 0) root.style.minHeight = `${reserve}px`;
  let lastWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    // Widths change line wrapping; drop the reservation once the demo is done so the
    // natural final height wins, and re-measure if it is still idle.
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    if (finished) root.style.minHeight = '';
  }, { passive: true });

  opts.reset(); setState('idle');

  if (reducedMotion()) { finish(); }
  else if (opts.autoplay !== false) {
    if (!('IntersectionObserver' in window)) start();
    else {
      // In view once 35% of the demo shows, or its visible part fills 35% of the screen:
      // a demo taller than a phone screen keeps playing while its own controls are in view.
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          const screen = e.rootBounds?.height ?? window.innerHeight;
          inView = e.isIntersecting && (e.intersectionRatio >= 0.35 || e.intersectionRect.height >= screen * 0.35);
          if (inView) { if (!started) { if (canRun()) start(); } else wake(); }
          else hold();
        }
      }, { threshold: [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35] });
      io.observe(root);
    }
  }

  return { play, pause, replay, finish, seek, get playing() { return playing; } };
}

/**
 * Tween from 0 to 1 over `ms` of playing time: progress only advances while
 * the demo is playing, holds while it is paused or off screen, and jumps to
 * the end under reduced motion or when the demo is finished at once.
 * Returns a cancel function.
 */
export function tween(root: HTMLElement, ms: number, frame: (k: number) => void): () => void {
  let done = 0; let last = performance.now(); let raf = 0; let cancelled = false;
  let mo: MutationObserver | null = null;
  const stop = () => { cancelled = true; cancelAnimationFrame(raf); mo?.disconnect(); };
  if (reducedMotion() || root.dataset.demo === 'done') { frame(1); return stop; }
  const tick = (now: number) => {
    if (cancelled) return;
    if (root.dataset.demo === 'done') { frame(1); stop(); return; }
    if (root.dataset.demo !== 'playing') {
      // Wait without spending frames until playback resumes.
      mo = new MutationObserver(() => { if (root.dataset.demo === 'playing' || root.dataset.demo === 'done') { mo!.disconnect(); mo = null; last = performance.now(); raf = requestAnimationFrame(tick); } });
      mo.observe(root, { attributes: true, attributeFilter: ['data-demo'] });
      return;
    }
    done += now - last; last = now;
    const k = Math.min(1, done / ms);
    frame(k);
    if (k < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return stop;
}

/** Type `text` into `el` one character at a time, starting at `t`. Returns the steps and the end time. */
export function typeSteps(el: () => HTMLElement | null, text: string, t: number, cps = 28): { steps: Step[]; end: number } {
  const steps: Step[] = [];
  const dt = 1000 / cps;
  for (let i = 1; i <= text.length; i++) {
    const slice = text.slice(0, i);
    steps.push({ t: Math.round(t + i * dt), run: () => { const n = el(); if (n) n.textContent = slice; } });
  }
  return { steps, end: Math.round(t + text.length * dt) };
}

/** Append a line of (trusted, authored) HTML to a terminal element, trimming old lines to the visible height. */
export function appendLine(term: HTMLElement, html: string, cls?: string) {
  const span = document.createElement('span');
  span.className = `term-line${cls ? ' ' + cls : ''}`;
  span.innerHTML = html;
  term.appendChild(span);
  while (term.scrollHeight > term.clientHeight + 2 && term.children.length > 1) term.removeChild(term.firstChild!);
}

/**
 * Calls `set(true)` while the element is on screen in a visible tab and
 * motion is allowed, `set(false)` otherwise. For continuous CSS animations
 * that aren't part of a sequence: they stop off screen and in hidden tabs.
 * Pass `motion: false` for effects that also run under reduced motion.
 */
export function whileSeen(el: Element, set: (live: boolean) => void, { threshold = 0.05, motion = true } = {}): void {
  let seen = false;
  const update = () => set(seen && !document.hidden && !(motion && reducedMotion()));
  new IntersectionObserver(([e]) => { seen = !!e?.isIntersecting; update(); }, { threshold }).observe(el);
  document.addEventListener('visibilitychange', update);
}
