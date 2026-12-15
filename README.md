# order-guard

Flags risky cash-on-delivery (COD) orders for Bangladeshi online shops before they get shipped.

## The problem

A meaningful share of COD orders placed with small and mid-sized Bangladeshi online shops are
never actually collected — fake orders, customers who chronically refuse delivery, orders placed
with a mismatched phone number or address. Couriers charge a return fee either way, so a shop that
ships blind eats the loss twice: once on the product and packaging, once on the return charge.

order-guard reads a shop's own order history and flags the orders that look risky — a repeat
refuser, a phone number that's been used against wildly different addresses, a number that looks
made up — with a plain-English reason, before the shop packs and ships.

## What it does

- Upload your order list (and its own return/refund history) as a CSV.
- Get back a risk score and a plain-English reason for every order that looks risky.
- Decide for yourself whether to ship, call to confirm, or ask for an advance.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4
- Vitest for unit tests
- The risk engine itself lives in framework-free `src/lib` — no Next.js or React dependency — so
  it's testable on its own and reusable outside the web app.

## Privacy

order-guard processes a shop's own order and customer records — phone numbers, addresses, and
delivery/return history for the shop's own customers. This is the shop's own data about its own
customers, not third-party data bought or scraped from anywhere else. See `ROADMAP.md` for when a
full Privacy Policy and Terms of Service land, ahead of accounts or billing.

## Status

Early development — see [`ROADMAP.md`](./ROADMAP.md) for what's built and what's next, and
[`CHANGELOG.md`](./CHANGELOG.md) for a day-by-day log of what shipped.
