import { fromStroops } from './amount';
import type { Holder } from './chain/types';

export function csvCell(value: string | number | undefined | null): string {
  const s = value === undefined || value === null ? '' : String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function registerToCsv(
  rows: readonly Holder[],
  opts: { distributors: readonly string[]; total: bigint; readAt: string },
): string {
  const headers = ['account', 'role', 'balance', 'share', 'trustline_state', 'read_at'];
  const lines = [headers.map(csvCell).join(',')];
  for (const h of rows) {
    const role = opts.distributors.includes(h.account) ? 'Distributor (unsold)' : 'Investor';
    const balance = fromStroops(h.balance);
    const share = opts.total > 0n ? `${(Number((h.balance * 10000n) / opts.total) / 100).toFixed(2)}%` : '0.00%';
    lines.push([h.account, role, balance, share, h.state, opts.readAt].map(csvCell).join(','));
  }
  return lines.join('\r\n') + '\r\n';
}
