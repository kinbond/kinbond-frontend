import type { Holder } from './chain/types';

export type SortKey = 'balance' | 'share' | 'state';
export type SortDir = 'asc' | 'desc';

export interface RegisterQuery {
  q: string;
  sort: SortKey;
  dir: SortDir;
}

const STATE_ORDER: Record<Holder['state'], number> = {
  authorized: 0,
  resting: 1,
  unadmitted: 2,
};

export function parseRegisterQuery(hash: string): RegisterQuery {
  const idx = hash.indexOf('?');
  const params = new URLSearchParams(idx >= 0 ? hash.slice(idx + 1) : '');
  const q = params.get('q') ?? '';
  const rawSort = params.get('sort');
  const sort: SortKey = rawSort === 'balance' || rawSort === 'share' || rawSort === 'state' ? rawSort : 'balance';
  const rawDir = params.get('dir');
  const dir: SortDir = rawDir === 'asc' || rawDir === 'desc' ? rawDir : 'desc';
  return { q, sort, dir };
}

export function formatRegisterHash(query: RegisterQuery): string {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.sort !== 'balance' || query.dir !== 'desc') {
    params.set('sort', query.sort);
    params.set('dir', query.dir);
  }
  const qs = params.toString();
  return qs ? `#/register?${qs}` : '#/register';
}

export function filterAndSortHolders(rows: readonly Holder[], query: RegisterQuery): Holder[] {
  const needle = query.q.trim().toLowerCase();
  const filtered = needle ? rows.filter((h) => h.account.toLowerCase().includes(needle)) : [...rows];
  const sign = query.dir === 'asc' ? 1 : -1;
  return filtered.sort((a, b) => {
    let cmp = 0;
    if (query.sort === 'state') {
      cmp = STATE_ORDER[a.state] - STATE_ORDER[b.state];
    } else {
      cmp = a.balance > b.balance ? 1 : a.balance < b.balance ? -1 : 0;
    }
    if (cmp !== 0) return cmp * sign;
    return a.account.localeCompare(b.account);
  });
}
