import { useEffect, useState } from 'react';
import { show } from '../amount';
import { useApp } from '../context';
import { useAsync } from '../useAsync';
import { CopyId } from '../components/CopyId';
import { StateBadge, STATE_HELP } from '../components/StateBadge';
import {
  filterAndSortHolders,
  formatRegisterHash,
  parseRegisterQuery,
  type RegisterQuery,
  type SortKey,
} from '../registerView';

export function RegisterPage() {
  const { cfg, chain } = useApp();
  const holders = useAsync(() => chain.holders(), [chain]);
  const [query, setQuery] = useState<RegisterQuery>(() => parseRegisterQuery(window.location.hash));

  useEffect(() => {
    const onHash = () => setQuery(parseRegisterQuery(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const updateQuery = (next: RegisterQuery) => {
    setQuery(next);
    const nextHash = formatRegisterHash(next);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  };

  const toggleSort = (col: SortKey) => {
    const dir = query.sort === col ? (query.dir === 'desc' ? 'asc' : 'desc') : col === 'state' ? 'asc' : 'desc';
    updateQuery({ ...query, sort: col, dir });
  };

  const ariaSort = (col: SortKey): 'ascending' | 'descending' | 'none' =>
    query.sort === col ? (query.dir === 'asc' ? 'ascending' : 'descending') : 'none';

  const sortArrow = (col: SortKey) => (query.sort === col ? (query.dir === 'asc' ? ' ↑' : ' ↓') : '');

  const allRows = holders.data ?? [];
  const total = allRows.reduce((s, h) => s + h.balance, 0n);
  const rows = filterAndSortHolders(allRows, query);

  return (
    <>
      <h1>Register</h1>
      <p className="lede">
        Every account with a {cfg.bond.code} trustline, read live from Horizon. On a coupon's record date the register
        closes, and this list is what the coupon snapshot is built from.
      </p>
      {holders.error && <div className="note-box error">Could not read holders: {holders.error}</div>}
      {holders.loading && !holders.data && <p className="muted">Loading the register…</p>}
      {holders.data && (
        <>
          <div className="row" style={{ marginBottom: '0.75rem', alignItems: 'center', gap: '0.75rem' }}>
            <input
              type="search"
              aria-label="Search accounts"
              placeholder="Search by account (G…)"
              value={query.q}
              onChange={(e) => updateQuery({ ...query, q: e.target.value })}
              spellCheck={false}
              style={{ maxWidth: '22rem' }}
            />
            <span className="small muted" aria-live="polite">
              Showing {rows.length} of {allRows.length} {allRows.length === 1 ? 'account' : 'accounts'}
            </span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Role</th>
                  <th className="num" aria-sort={ariaSort('balance')}>
                    <button type="button" className="ghost" onClick={() => toggleSort('balance')}>
                      Balance{sortArrow('balance')}
                    </button>
                  </th>
                  <th className="num" aria-sort={ariaSort('share')}>
                    <button type="button" className="ghost" onClick={() => toggleSort('share')}>
                      Share{sortArrow('share')}
                    </button>
                  </th>
                  <th aria-sort={ariaSort('state')}>
                    <button type="button" className="ghost" onClick={() => toggleSort('state')}>
                      Trustline{sortArrow('state')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((h) => (
                  <tr key={h.account}>
                    <td>
                      <CopyId id={h.account} />
                    </td>
                    <td>{cfg.distributors.includes(h.account) ? 'Distributor (unsold)' : 'Investor'}</td>
                    <td className="num">{show(h.balance)}</td>
                    <td className="num">{total > 0n ? `${(Number((h.balance * 10000n) / total) / 100).toFixed(2)}%` : '–'}</td>
                    <td>
                      <StateBadge state={h.state} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      <p className="small muted">{STATE_HELP.unadmitted}</p>
    </>
  );
}
