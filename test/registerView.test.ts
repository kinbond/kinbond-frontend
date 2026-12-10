// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { filterAndSortHolders, formatRegisterHash, parseRegisterQuery } from '../src/registerView';
import type { Holder } from '../src/chain/types';

const SAMPLE: Holder[] = [
  { account: 'GAAA111', balance: 100n, state: 'unadmitted' },
  { account: 'GBBB222', balance: 500n, state: 'resting' },
  { account: 'GCCC333', balance: 250n, state: 'authorized' },
];

describe('registerView', () => {
  it('parses and formats URL hash query params round-trip', () => {
    expect(parseRegisterQuery('#/register')).toEqual({ q: '', sort: 'balance', dir: 'desc' });
    const hash = formatRegisterHash({ q: 'BBB', sort: 'state', dir: 'asc' });
    expect(hash).toBe('#/register?q=BBB&sort=state&dir=asc');
    expect(parseRegisterQuery(hash)).toEqual({ q: 'BBB', sort: 'state', dir: 'asc' });
    expect(formatRegisterHash({ q: '', sort: 'balance', dir: 'desc' })).toBe('#/register');
  });

  it('filters case-insensitively by account substring', () => {
    const out = filterAndSortHolders(SAMPLE, { q: 'bbb', sort: 'balance', dir: 'desc' });
    expect(out.map((h) => h.account)).toEqual(['GBBB222']);
  });

  it('sorts by balance, share, and state in both directions', () => {
    expect(filterAndSortHolders(SAMPLE, { q: '', sort: 'balance', dir: 'desc' }).map((h) => h.account)).toEqual([
      'GBBB222',
      'GCCC333',
      'GAAA111',
    ]);
    expect(filterAndSortHolders(SAMPLE, { q: '', sort: 'share', dir: 'asc' }).map((h) => h.account)).toEqual([
      'GAAA111',
      'GCCC333',
      'GBBB222',
    ]);
    expect(filterAndSortHolders(SAMPLE, { q: '', sort: 'state', dir: 'asc' }).map((h) => h.account)).toEqual([
      'GCCC333',
      'GBBB222',
      'GAAA111',
    ]);
    expect(filterAndSortHolders(SAMPLE, { q: '', sort: 'state', dir: 'desc' }).map((h) => h.account)).toEqual([
      'GAAA111',
      'GBBB222',
      'GCCC333',
    ]);
  });
});
