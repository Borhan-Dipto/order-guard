import { describe, expect, it } from "vitest";
import { combineSignals } from "./index";
import type { OrderRecord, RiskSignal } from "../types";

const order: OrderRecord = {
  orderId: "ORD-1",
  phone: "01711000000",
  address: "House 1, Road 1, Dhaka",
  status: "pending",
};

function signal(overrides: Partial<RiskSignal> = {}): RiskSignal {
  return {
    id: "test-signal",
    label: "Test signal",
    reason: "Because it's a test.",
    weight: 40,
    ...overrides,
  };
}

describe("combineSignals", () => {
  it("scores an order with no signals as 0 and low risk", () => {
    const result = combineSignals(order, []);
    expect(result).toEqual({
      orderId: "ORD-1",
      phone: "01711000000",
      score: 0,
      level: "low",
      signals: [],
    });
  });

  it("sums the weight of every signal that fired", () => {
    const result = combineSignals(order, [signal({ weight: 20 }), signal({ weight: 15 })]);
    expect(result.score).toBe(35);
    expect(result.signals).toHaveLength(2);
  });

  it("caps the combined score at 100", () => {
    const result = combineSignals(order, [
      signal({ weight: 80 }),
      signal({ weight: 80 }),
    ]);
    expect(result.score).toBe(100);
  });

  it("classifies risk bands at the boundaries", () => {
    expect(combineSignals(order, [signal({ weight: 33 })]).level).toBe("low");
    expect(combineSignals(order, [signal({ weight: 34 })]).level).toBe("medium");
    expect(combineSignals(order, [signal({ weight: 66 })]).level).toBe("medium");
    expect(combineSignals(order, [signal({ weight: 67 })]).level).toBe("high");
    expect(combineSignals(order, [signal({ weight: 100 })]).level).toBe("high");
  });

  it("keeps the order's own orderId and phone in the result", () => {
    const other: OrderRecord = { ...order, orderId: "ORD-2", phone: "01999999999" };
    const result = combineSignals(other, []);
    expect(result.orderId).toBe("ORD-2");
    expect(result.phone).toBe("01999999999");
  });
});
