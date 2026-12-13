# Changelog

All notable changes to this repository. Versions follow semver; 0.x means
the interface may still change.

## [Unreleased]

## [0.2.0] - 2026-12-13

### Added
- SEP-10 sign-in before onboarding. The portal reads `WEB_AUTH_ENDPOINT` and
  `SIGNING_KEY` from the server's `stellar.toml` and checks the challenge
  before the wallet signs: right signing key, sequence 0, this account, this
  domain. A forged challenge or an endpoint on another origin is never
  signed.

### Changed
- The portal uses the hosted approval server
  (https://kinbond-backend.onrender.com) instead of a local one, and the
  Transfer page explains that the free server can take a minute to wake.

## [0.1.0] - 2026-11-29

### Added
- Overview, Register, Portfolio and Transfer pages, reading live from
  Horizon and the coupon distributor contract.
- SEP-8 transfer flow with `checkRevision`: the wallet is only asked to sign
  a revision that is exactly the expected five-operation sandwich.
- One-transaction trustline setup, the SEP-8 onboarding form, and coupon
  claims with proofs from the approval server or the published snapshot.
- `scripts/live-check.ts`, which runs the transfer and claim code against
  testnet with a keypair wallet.
