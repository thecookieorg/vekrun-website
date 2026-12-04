import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const txt = readFileSync(new URL('../../public/.well-known/security.txt', import.meta.url), 'utf8');
const field = (k: string) => [...txt.matchAll(new RegExp(`^${k}: (.+)$`, 'gm'))].map((m) => m[1]!.trim());

describe('security.txt (RFC 9116)', () => {
  it('has the required Contact and exactly one Expires', () => {
    expect(field('Contact').length).toBeGreaterThan(0);
    expect(field('Expires')).toHaveLength(1);
  });

  it('expires in the future, within a year, and is renewed before the last 30 days', () => {
    const expires = new Date(field('Expires')[0]!).getTime();
    const now = Date.now();
    const day = 86_400_000;
    expect(Number.isNaN(expires)).toBe(false);
    expect(expires - now, 'renew Expires in public/.well-known/security.txt').toBeGreaterThan(30 * day);
    expect(expires - now).toBeLessThanOrEqual(366 * day);
  });

  it('uses only HTTPS or mailto contacts', () => {
    for (const c of field('Contact')) expect(c).toMatch(/^(mailto:|https:\/\/)/);
  });
});
