/** How a past or current order turned out, from the shop's own records. */
export type DeliveryStatus = "delivered" | "returned" | "refused" | "cancelled" | "pending";

/** An order as the shop recorded it — the order being screened, or one from its own history. */
export interface OrderRecord {
  /** The shop's own order or invoice number, e.g. "VST-100231". */
  orderId: string;
  /** Customer phone, any common Bangladeshi format (not yet normalised — see note in
   * `signals/duplicate-number.ts` about the planned `bd-phone` dependency). */
  phone: string;
  /** Delivery address as the shop recorded it, free text. */
  address: string;
  status: DeliveryStatus;
  /** ISO date (YYYY-MM-DD) the order was placed or handed to the courier. */
  date?: string;
}

/** How risky an order looks, in plain terms a shop owner reads directly. */
export type RiskLevel = "low" | "medium" | "high";

/** One rule that fired for an order, with a human-readable reason and how much it should count
 * towards the combined score. `weight` is on a 0–100 scale and signals are combined by
 * `combineSignals` in `risk-score/index.ts` — see that module for exactly how. */
export interface RiskSignal {
  /** Stable machine-readable id for the rule that fired, e.g. "repeat-return". */
  id: string;
  /** Short label for a results-table badge, e.g. "Repeat returns". */
  label: string;
  /** Full plain-English sentence explaining why this order was flagged. */
  reason: string;
  weight: number;
}

/** The combined verdict for one order: every signal that fired, rolled into a single score and
 * level a shop owner can scan quickly. */
export interface RiskResult {
  orderId: string;
  phone: string;
  score: number;
  level: RiskLevel;
  signals: RiskSignal[];
}
