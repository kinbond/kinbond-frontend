import { useState } from 'react';
import type { Transaction } from '@stellar/stellar-sdk';
import type { Config } from '../config';

/** Build a Stellar Laboratory XDR viewer URL for the given network. */
export function stellarLabUrl(xdr: string, network: Config['network']): string {
  const labNetwork = network === 'testnet' ? 'testnet' : 'mainnet';
  const params = new URLSearchParams({
    input: xdr,
    type: 'TransactionEnvelope',
    network: labNetwork,
  });
  return `https://lab.stellar.org/xdr/view?${params.toString()}`;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      /* clipboard blocked */
    }
  };
  return (
    <button type="button" className="ghost" onClick={() => void copy()} aria-label={label}>
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

/** Collapsed raw XDR and hash inspector for experts verifying a transaction before signing. */
export function RawTxDetails({ tx, network }: { tx: Transaction; network: Config['network'] }) {
  const xdr = tx.toXDR();
  const hash = toHex(tx.hash());
  const labHref = stellarLabUrl(xdr, network);

  return (
    <details className="raw-tx">
      <summary>Show transaction</summary>
      <div className="raw-tx-body">
        <div className="raw-tx-field">
          <div className="raw-tx-head">
            <span className="small muted">Transaction hash</span>
            <CopyButton value={hash} label="Copy transaction hash" />
          </div>
          <code className="mono raw-tx-value" data-testid="raw-tx-hash">
            {hash}
          </code>
        </div>

        <div className="raw-tx-field">
          <div className="raw-tx-head">
            <span className="small muted">Raw XDR</span>
            <CopyButton value={xdr} label="Copy transaction XDR" />
          </div>
          <pre className="mono raw-tx-xdr" data-testid="raw-tx-xdr">
            {xdr}
          </pre>
        </div>

        <p className="small" style={{ margin: 0 }}>
          <a href={labHref} target="_blank" rel="noreferrer">
            Open in Stellar Laboratory
          </a>
        </p>
      </div>
    </details>
  );
}
