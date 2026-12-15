import { describe, expect, it } from "vitest";
import { repeatReturnSignal } from "./repeat-return";
import type { OrderRecord } from "../types";

function order(overrides: Partial<OrderRecord> = {}): OrderRecord {
  return {
    orderId: "ORD-1",
    phone: "01711000000",
    address: "House 1, Road 1, Dhaka",
    status: "pending",
    ...overrides,
  };
}

describe("repeatReturnSignal", () => {
  it("returns null when the customer has no past orders", () => {
    expect(repeatReturnSignal(order(), [])).toBeNull();
  });

  it("returns null when past returns are below the default threshold of 2", () => {
    const current = order({ orderId: "ORD-5" });
    const past = [order({ orderId: "ORD-1", status: "returned" })];
    expect(repeatReturnSignal(current, past)).toBeNull();
  });

  it("fires at the default threshold of 2 past returned/refused orders", () => {
    const current = order({ orderId: "ORD-5" });
    const past = [
      order({ orderId: "ORD-1", status: "returned" }),
      order({ orderId: "ORD-2", status: "refused" }),
    ];
    const signal = repeatReturnSignal(current, past);
    expect(signal).not.toBeNull();
    expect(signal?.id).toBe("repeat-return");
    expect(signal?.reason).toContain("2 past orders");
    expect(signal?.weight).toBe(40);
  });

  it("increases weight, capped at 80, for more past returns", () => {
    const current = order({ orderId: "ORD-9" });
    const past = Array.from({ length: 6 }, (_, i) =>
      order({ orderId: `ORD-${i}`, status: "returned" }),
    );
    const signal = repeatReturnSignal(current, past);
    // threshold 2, 6 returns -> 4 over threshold -> 40 + 4*10 = 80 (not capped yet)
    expect(signal?.weight).toBe(80);

    const manyPast = Array.from({ length: 20 }, (_, i) =>
      order({ orderId: `ORD-many-${i}`, status: "returned" }),
    );
    const cappedSignal = repeatReturnSignal(current, manyPast);
    expect(cappedSignal?.weight).toBe(80);
  });

  it("does not count delivered, pending or cancelled orders", () => {
    const current = order({ orderId: "ORD-5" });
    const past = [
      order({ orderId: "ORD-1", status: "delivered" }),
      order({ orderId: "ORD-2", status: "pending" }),
      order({ orderId: "ORD-3", status: "cancelled" }),
    ];
    expect(repeatReturnSignal(current, past)).toBeNull();
  });

  it("ignores past orders from a different phone number", () => {
    const current = order({ orderId: "ORD-5", phone: "01711000000" });
    const past = [
      order({ orderId: "ORD-1", phone: "01811111111", status: "returned" }),
      order({ orderId: "ORD-2", phone: "01811111111", status: "refused" }),
    ];
    expect(repeatReturnSignal(current, past)).toBeNull();
  });

  it("excludes the order being screened from its own history by order id", () => {
    const current = order({ orderId: "ORD-1", status: "returned" });
    // Same orderId reappearing in "past orders" (e.g. a sloppy export) shouldn't count itself.
    const past = [order({ orderId: "ORD-1", status: "returned" })];
    expect(repeatReturnSignal(current, past)).toBeNull();
  });

  it("respects a custom threshold", () => {
    const current = order({ orderId: "ORD-9" });
    const past = [order({ orderId: "ORD-1", status: "returned" })];
    expect(repeatReturnSignal(current, past, { threshold: 1 })).not.toBeNull();
    expect(repeatReturnSignal(current, past, { threshold: 2 })).toBeNull();
  });
});
