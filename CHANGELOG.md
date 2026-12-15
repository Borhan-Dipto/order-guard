# Changelog

## 2026-12-15
- Project scaffolding (Next.js 16 + TypeScript, Tailwind v4, Vitest, CI, roadmap/changelog/license)
  and the start of the risk engine: core order/signal/result types (`src/lib/types.ts`), a
  repeat-return signal that flags a phone number with 2+ past orders returned or refused
  (`src/lib/signals/repeat-return.ts`), and a risk-score combiner that rolls every signal that
  fired for an order into a single 0–100 score and a low/medium/high band
  (`src/lib/risk-score/index.ts`). 13 unit tests. Lint, typecheck, test and build all passed.
- Mismatched phone/address signal (`src/lib/signals/mismatched-address.ts`): flags an order when
  its phone number has been used against 3+ distinct delivery addresses, or its address has been
  used by 3+ distinct phone numbers, across the shop's whole order book (addresses are compared
  after collapsing case/whitespace/punctuation so re-typing the same address twice isn't counted
  as two). 7 new unit tests (20/20 total). Lint, typecheck, test and build all passed.
