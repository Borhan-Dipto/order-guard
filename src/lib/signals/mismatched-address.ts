import type { OrderRecord, RiskSignal } from "../types";

export interface MismatchedAddressOptions {
  /** Distinct addresses (for one phone number) or distinct phone numbers (for one address) at or
   * above which the signal fires. Default 3: a customer legitimately ordering to home and then
   * office is normal; a phone or address spread across three or more is the pattern worth
   * flagging — a classic sign of a fake or burner order, or several orders placed under someone
   * else's details. */
  threshold?: number;
}

const DEFAULT_THRESHOLD = 3;

/** Collapses whitespace/case/punctuation differences so "House 1, Road 2" and "house 1 road 2"
 * count as the same address, without needing a full address-parsing library. This is intentionally
 * crude — it will not catch "House 1" vs "Flat 1A, House 1", a genuinely different address written
 * two different ways. */
function normalizeAddress(address: string): string {
  return address
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Flags an order when its phone number has been used against several distinct addresses, or its
 * address has been used by several distinct phone numbers, across the shop's whole order book —
 * not just this one customer's own history, since the point is to catch a number or address being
 * reused in a way no single customer's history would show on its own.
 *
 * Unlike `repeatReturnSignal`, this can flag an order for either reason at once (phone spread
 * across addresses AND address spread across phones), so it returns an array rather than a single
 * signal — empty when neither condition is met.
 *
 * Phone numbers are compared as given, not normalised to a canonical format — see the note in
 * `types.ts` about the planned `bd-phone` dependency for that.
 */
export function mismatchedAddressSignal(
  order: OrderRecord,
  allOrders: OrderRecord[],
  options: MismatchedAddressOptions = {},
): RiskSignal[] {
  const threshold = options.threshold ?? DEFAULT_THRESHOLD;
  const signals: RiskSignal[] = [];

  const addressesForPhone = new Set(
    allOrders.filter((o) => o.phone === order.phone).map((o) => normalizeAddress(o.address)),
  );
  if (addressesForPhone.size >= threshold) {
    signals.push({
      id: "phone-multiple-addresses",
      label: "Phone used at many addresses",
      reason: `This phone number has been used with ${addressesForPhone.size} different delivery addresses.`,
      weight: Math.min(35 + (addressesForPhone.size - threshold) * 10, 70),
    });
  }

  const normalizedCurrentAddress = normalizeAddress(order.address);
  const phonesForAddress = new Set(
    allOrders
      .filter((o) => normalizeAddress(o.address) === normalizedCurrentAddress)
      .map((o) => o.phone),
  );
  if (phonesForAddress.size >= threshold) {
    signals.push({
      id: "address-multiple-phones",
      label: "Address used by many phones",
      reason: `This delivery address has been used with ${phonesForAddress.size} different phone numbers.`,
      weight: Math.min(35 + (phonesForAddress.size - threshold) * 10, 70),
    });
  }

  return signals;
}
