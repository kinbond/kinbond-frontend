// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { csvCell, registerToCsv } from '../src/registerCsv';
import type { Holder } from '../src/chain/types';

describe('registerToCsv', () => {
  it('formats a small register with exact stroops amounts, shares, roles, states, and read timestamp', () => {
    const holders: Holder[] = [
      { account: 'GDIST111', balance: 750_0000000n, state: 'resting' },
      { account: 'GINV222', balance: 250_5000000n, state: 'unadmitted' },
    ];
    const total = 1000_5000000n;
    const csv = registerToCsv(holders, {
      distributors: ['GDIST111'],
      total,
      readAt: '2026-12-10T02:00:00.000Z',
    });
    const lines = csv.trim().split('\r\n');
    expect(lines).toEqual([
      'account,role,balance,share,trustline_state,read_at',
      'GDIST111,Distributor (unsold),750.0000000,74.96%,resting,2026-12-10T02:00:00.000Z',
      'GINV222,Investor,250.5000000,25.03%,unadmitted,2026-12-10T02:00:00.000Z',
    ]);
  });

  it('quotes cells containing commas, quotes, or newlines per RFC 4180', () => {
    expect(csvCell('plain')).toBe('plain');
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('line1\nline2')).toBe('"line1\nline2"');
  });
});
