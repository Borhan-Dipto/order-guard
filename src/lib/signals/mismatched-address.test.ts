import { describe, expect, it } from "vitest";
import { mismatchedAddressSignal } from "./mismatched-address";
import type { OrderRecord } from "../types";

function order(overrides: Partial<OrderRecord> = {}): OrderRecord {
  return {
    orderId: "ORD-1",
    phone: "01711000000",
    address: "House 1, Road 2, Dhaka",
    status: "pending",
    ...overrides,
  };
}

describe("mismatchedAddressSignal", () => {
  it("returns no signals when the phone and address each appear only once", () => {
    const current = order();
    expect(mismatchedAddressSignal(current, [current])).toEqual([]);
  });

  it("returns no signals below the default threshold of 3 distinct addresses", () => {
    const current = order({ orderId: "ORD-2", address: "House 2, Dhaka" });
    const all = [order({ orderId: "ORD-1", address: "House 1, Dhaka" }), current];
    expect(mismatchedAddressSignal(current, all)).toEqual([]);
  });

  it("flags a phone number used across 3+ distinct addresses", () => {
    const current = order({ orderId: "ORD-3", address: "House 3, Dhaka" });
    const all = [
      order({ orderId: "ORD-1", address: "House 1, Dhaka" }),
      order({ orderId: "ORD-2", address: "House 2, Dhaka" }),
      current,
    ];
    const signals = mismatchedAddressSignal(current, all, { threshold: 3 });
    expect(signals).toHaveLength(1);
    expect(signals[0].id).toBe("phone-multiple-addresses");
    expect(signals[0].reason).toContain("3 different delivery addresses");
  });

  it("flags an address used by 3+ distinct phone numbers", () => {
    const current = order({ orderId: "ORD-3", phone: "01700000003" });
    const all = [
      order({ orderId: "ORD-1", phone: "01700000001" }),
      order({ orderId: "ORD-2", phone: "01700000002" }),
      current,
    ];
    const signals = mismatchedAddressSignal(current, all);
    expect(signals).toHaveLength(1);
    expect(signals[0].id).toBe("address-multiple-phones");
    expect(signals[0].reason).toContain("3 different phone numbers");
  });

  it("can fire both signals at once", () => {
    const current = order({ orderId: "ORD-5", phone: "01700000005", address: "House 5, Dhaka" });
    const all = [
      // Same phone as current, different addresses.
      order({ orderId: "ORD-1", phone: "01700000005", address: "House 1, Dhaka" }),
      order({ orderId: "ORD-2", phone: "01700000005", address: "House 2, Dhaka" }),
      // Same address as current, different phones.
      order({ orderId: "ORD-3", phone: "01700000003", address: "House 5, Dhaka" }),
      order({ orderId: "ORD-4", phone: "01700000004", address: "House 5, Dhaka" }),
      current,
    ];
    const signals = mismatchedAddressSignal(current, all);
    const ids = signals.map((s) => s.id).sort();
    expect(ids).toEqual(["address-multiple-phones", "phone-multiple-addresses"]);
  });

  it("treats whitespace, case and punctuation differences as the same address", () => {
    const current = order({ orderId: "ORD-3", address: "house 3 dhaka" });
    const all = [
      order({ orderId: "ORD-1", address: "House 1, Dhaka" }),
      order({ orderId: "ORD-2", address: "  HOUSE   2,  Dhaka " }),
      current,
    ];
    expect(mismatchedAddressSignal(current, all)).toHaveLength(1);

    // But a sloppy re-entry of the SAME address should not count as a new distinct one.
    const sameAddressTwice = order({ orderId: "ORD-9", address: "House 9, Dhaka" });
    const dup = [
      sameAddressTwice,
      order({ orderId: "ORD-10", address: "house 9, dhaka" }),
      order({ orderId: "ORD-11", address: "  House  9,  Dhaka  " }),
    ];
    expect(mismatchedAddressSignal(sameAddressTwice, dup)).toEqual([]);
  });

  it("respects a custom threshold", () => {
    const current = order({ orderId: "ORD-2", address: "House 2, Dhaka" });
    const all = [order({ orderId: "ORD-1", address: "House 1, Dhaka" }), current];
    expect(mismatchedAddressSignal(current, all, { threshold: 2 })).toHaveLength(1);
    expect(mismatchedAddressSignal(current, all, { threshold: 3 })).toEqual([]);
  });
});
