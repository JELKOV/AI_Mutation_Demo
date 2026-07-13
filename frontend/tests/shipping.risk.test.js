import { describe, expect, it } from "vitest";

import {
  canConfirmOrder,
  isInvalidOrderTotal,
  qualifiesForFreeShipping,
  qualifiesForPriorityShipping,
} from "../src/domain/shipping.js";


describe("risk-based edge-case tests", () => {
  it("accepts an order at exactly the free-shipping threshold", () => {
    expect(qualifiesForFreeShipping(50_000)).toBe(true);
  });

  it("grants priority shipping to a VIP below the amount threshold", () => {
    expect(qualifiesForPriorityShipping(true, 60_000)).toBe(true);
  });

  it("grants priority shipping to a non-VIP above the amount threshold", () => {
    expect(qualifiesForPriorityShipping(false, 120_000)).toBe(true);
  });

  it("rejects confirmation when payment is complete but stock is unavailable", () => {
    expect(canConfirmOrder(true, false)).toBe(false);
  });

  it("rejects confirmation when stock exists but payment is incomplete", () => {
    expect(canConfirmOrder(false, true)).toBe(false);
  });

  it("rejects a negative order total", () => {
    expect(isInvalidOrderTotal(-1_000)).toBe(true);
  });

  it("rejects a non-numeric order total", () => {
    expect(isInvalidOrderTotal(Number.NaN)).toBe(true);
  });
});
