import type { OrderRecord, RiskLevel, RiskResult, RiskSignal } from "../types";

/** Score bands a shop owner can act on at a glance: "low" needs no attention, "medium" is worth a
 * second look, "high" is worth calling to confirm before shipping. Checked high-to-low so a score
 * sitting exactly on a boundary gets the higher band. */
const LEVEL_THRESHOLDS: { level: RiskLevel; min: number }[] = [
  { level: "high", min: 67 },
  { level: "medium", min: 34 },
  { level: "low", min: 0 },
];

function levelForScore(score: number): RiskLevel {
  for (const { level, min } of LEVEL_THRESHOLDS) {
    if (score >= min) return level;
  }
  return "low";
}

/**
 * Rolls every signal that fired for an order into one score (0–100, summed and capped — a second
 * or third signal firing always pushes the score up, never double-counts past 100) and a risk
 * band. An order with no signals is "low" risk by definition, not an error case.
 */
export function combineSignals(order: OrderRecord, signals: RiskSignal[]): RiskResult {
  const rawScore = signals.reduce((total, signal) => total + signal.weight, 0);
  const score = Math.min(rawScore, 100);

  return {
    orderId: order.orderId,
    phone: order.phone,
    score,
    level: levelForScore(score),
    signals,
  };
}
