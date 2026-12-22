# transfers contract

## Requirements

- The fee is 3% of the transferred amount. The bank charges us per volume, so there is no fixed part.
- Transfers under 1000 cents are free.

## API Contracts

- `transferFee(cents)` returns the fee in whole cents, rounded half up.

## Acceptance Criteria

The tests pin every criterion; this document declares no group.

## Last Updated

Update this document whenever the fee policy changes.
