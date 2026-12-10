import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { TransactionBuilder, type Transaction } from '@stellar/stellar-sdk';
import { RawTxDetails, stellarLabUrl } from '../src/components/RawTxDetails';
import { cfg, sandwich } from './fixtures';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function sampleTx(): Transaction {
  const xdr = sandwich({ amount: '25' });
  return TransactionBuilder.fromXDR(xdr, cfg.networkPassphrase) as Transaction;
}

describe('stellarLabUrl', () => {
  it('targets testnet when config network is testnet', () => {
    const url = new URL(stellarLabUrl('AAAA+test/==', 'testnet'));
    expect(url.origin).toBe('https://lab.stellar.org');
    expect(url.pathname).toBe('/xdr/view');
    expect(url.searchParams.get('network')).toBe('testnet');
    expect(url.searchParams.get('type')).toBe('TransactionEnvelope');
    expect(url.searchParams.get('input')).toBe('AAAA+test/==');
  });

  it('targets mainnet when config network is public', () => {
    const url = new URL(stellarLabUrl('AAAA==', 'public'));
    expect(url.searchParams.get('network')).toBe('mainnet');
  });
});

describe('RawTxDetails', () => {
  it('renders collapsed by default with XDR, hash, copy buttons, and Stellar Lab link', () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const tx = sampleTx();
    const expectedXdr = tx.toXDR();
    const expectedHash = Array.from(tx.hash(), (b) => b.toString(16).padStart(2, '0')).join('');

    const { container } = render(<RawTxDetails tx={tx} network="testnet" />);

    const details = container.querySelector('details') as HTMLDetailsElement;
    expect(details).toBeTruthy();
    expect(details.open).toBe(false);
    expect(screen.getByText('Show transaction')).toBeTruthy();

    expect(screen.getByTestId('raw-tx-hash').textContent).toBe(expectedHash);
    expect(screen.getByTestId('raw-tx-xdr').textContent).toBe(expectedXdr);

    const labLink = screen.getByRole('link', { name: /Open in Stellar Laboratory/i }) as HTMLAnchorElement;
    expect(labLink.href).toBe(stellarLabUrl(expectedXdr, 'testnet'));

    fireEvent.click(screen.getByRole('button', { name: 'Copy transaction hash' }));
    expect(writeText).toHaveBeenCalledWith(expectedHash);

    fireEvent.click(screen.getByRole('button', { name: 'Copy transaction XDR' }));
    expect(writeText).toHaveBeenCalledWith(expectedXdr);
  });

  it('uses mainnet Stellar Laboratory link on public network', () => {
    const tx = sampleTx();
    render(<RawTxDetails tx={tx} network="public" />);
    const labLink = screen.getByRole('link', { name: /Open in Stellar Laboratory/i }) as HTMLAnchorElement;
    expect(new URL(labLink.href).searchParams.get('network')).toBe('mainnet');
  });
});
