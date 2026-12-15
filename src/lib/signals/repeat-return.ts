import type { OrderRecord, RiskSignal } from "../types";

export interface RepeatReturnOptions {
  /** Count of past returned/refused orders at or above which the signal fires. Default 2: a
   * single return is normal (wrong size, changed mind); two or more from the same phone number
   * is the pattern worth flagging. */
  threshold?: number;
}

const DEFAULT_THRESHOLD = 2;

/**
 * Flags an order when the same phone number has `threshold` or more past orders that were
 * returned or refused, not counting the order being screened itself. "Returned" and "refused" are
 * counted together because from the shop's point of view both end the same way: nothing was
 * collected, and the courier still charges a return fee either way.
 */
export function repeatReturnSignal(
  order: OrderRecord,
  pastOrders: OrderRecord[],
  options: RepeatReturnOptions = {},
): RiskSignal | null {
  const threshold = options.threshold ?? DEFAULT_THRESHOLD;

  const pastForCustomer = pastOrders.filter(
    (past) => past.phone === order.phone && past.orderId !== order.orderId,
  );
  const returnedCount = pastForCustomer.filter(
    (past) => past.status === "returned" || past.status === "refused",
  ).length;

  if (returnedCount < threshold) return null;

  const extraOverThreshold = returnedCount - threshold;
  return {
    id: "repeat-return",
    label: "Repeat returns",
    reason:
      returnedCount === 1
        ? "This phone number has 1 past order that was returned or refused."
        : `This phone number has ${returnedCount} past orders that were returned or refused.`,
    weight: Math.min(40 + extraOverThreshold * 10, 80),
  };
}
