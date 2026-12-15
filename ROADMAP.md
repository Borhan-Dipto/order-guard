# Roadmap

order-guard is built in small, shippable steps — one item per working day. Each item must leave
the app building, linted and fully tested. Tick an item (`- [x]`) in the same commit that
completes it, and add a line to `CHANGELOG.md`.

Rules for every step:
- Real behaviour only: no filler commits, no placeholder features.
- Every change to `src/lib` comes with tests.
- Anything presented as a confirmed signal (operator-detection ranges, burner-number heuristics,
  etc.) is marked **unverified**/**heuristic** until checked against real data.
- "Done" means launched and able to make money, not just feature-complete — see Phase 3 below,
  and the owner's project doc `portfolio-strategy.md` for why.

## Phase 1 — Risk engine
- [x] Core types: `OrderRecord`, `RiskSignal`, `RiskResult`
- [x] Repeat-return signal: flag a customer/phone with N or more returned/refused orders in their
      own order history
- [x] Risk-score combiner: turns the signals that fired for an order into a single score plus a
      plain-English reason
- [ ] Mismatched phone/address signal: the same phone number used against several very different
      addresses, or the same address used by several different phone numbers
- [ ] Duplicate/burner-number heuristic (placeholder — see note below)
- [ ] CSV parsing with header auto-detection for an orders file and its own return/refund history

> **Dependency note:** the strategy doc calls for the duplicate/burner-number signal to use the
> sibling **bd-phone** library's operator/pattern detection once it's published to npm. bd-phone
> doesn't exist yet as a published package, so this item ships as a small local heuristic
> (structural checks only: too-short/too-long, obviously sequential or repeated digits) explicitly
> flagged as a placeholder in its own code comments. Replace it with a real `bd-phone` import, and
> remove the placeholder flag, once that library is published — track that as its own later item
> once bd-phone actually ships.

## Phase 2 — The app
- [ ] Upload screen: drop an orders CSV (with return/refund history)
- [ ] Column mapping screen with guessed mappings the user can correct
- [ ] Results table: risk score, plain-English reason, filter by risk level, search
- [ ] Export flagged results to CSV
- [ ] Download a sample dataset and a "try with sample data" button
- [ ] Bangla / English interface toggle
- [ ] Dark mode
- [ ] Accessibility pass (keyboard, focus, contrast, screen-reader labels)

## Phase 3 — Launch: accounts, billing and go-live

A finished engine and a polished UI are not "done" — order-guard is meant to be a real product a
shop owner can sign up for and pay for, not a portfolio demo. See the project's business-strategy
doc for the full reasoning; this phase is its checklist for order-guard specifically.

- [ ] User accounts (email magic link or Google sign-in) — saved customer risk history per shop,
      instead of re-uploading and re-checking from scratch every visit
- [ ] Keep customer risk history across multiple uploads, not just the latest one
- [ ] Pricing page: a free tier (occasional manual bulk checks, no saved history) and a paid tier
      (saved customer risk history, bulk limits lifted)
- [ ] Billing: manual bKash/Nagad payment + manual activation to start; move to SSLCommerz
      (bKash/Nagad/Rocket/cards) once there's real paying demand
- [ ] Usage limits enforced per plan (e.g. a free-tier monthly check cap)
- [ ] Terms of Service and Privacy Policy — explicit that this processes the shop's own
      customers' order and behavior history, not third-party data, so this is explicit, not
      boilerplate
- [ ] Production deploy on a real custom domain
- [ ] Launch bar met: a stranger lands on the page, understands the problem in one scroll, can try
      it free with their own CSV, and can subscribe without emailing Borhan to ask how
