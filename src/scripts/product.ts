/**
 * Small helpers shared by the Product page demonstrations.
 */
import { whileSeen } from '@/scripts/sequence';

/**
 * Wires a WAI-ARIA tab list: click, arrow keys, Home and End. The markup sets
 * the initial `aria-selected`; `onSelect` receives the chosen tab's key
 * (`data-key`) and whether a visitor chose it. Returns `select` so a demo can
 * move between tabs itself.
 */
export function tabs(list: HTMLElement, onSelect: (key: string, byVisitor: boolean) => void) {
  const all = () => [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
  const select = (key: string, byVisitor = false) => {
    for (const t of all()) {
      const on = t.dataset.key === key;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    }
    onSelect(key, byVisitor);
  };
  list.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[role="tab"]');
    if (t?.dataset.key) select(t.dataset.key, true);
  });
  list.addEventListener('keydown', (e) => {
    const items = all();
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (i < 0) return;
    const horizontal = list.getAttribute('aria-orientation') !== 'vertical';
    const next = { [horizontal ? 'ArrowRight' : 'ArrowDown']: i + 1, [horizontal ? 'ArrowLeft' : 'ArrowUp']: i - 1, Home: 0, End: items.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const t = items[(next + items.length) % items.length]!;
    t.focus();
    select(t.dataset.key!, true);
  });
  return select;
}

/** Toggles `is-live` on the element while it can be seen, for continuous CSS motion. */
export const live = (el: HTMLElement, threshold = 0.1) => whileSeen(el, (on) => el.classList.toggle('is-live', on), { threshold });
