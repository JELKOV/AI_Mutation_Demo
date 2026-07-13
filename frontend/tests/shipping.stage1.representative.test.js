import { describe, expect, it } from "vitest";

import {
  canConfirmOrder,
  qualifiesForFreeShipping,
  qualifiesForPriorityShipping,
} from "../src/domain/shipping.js";


describe("stage 1: representative examples", () => {
  it("accepts an order above the free-shipping threshold", () => {
    expect(qualifiesForFreeShipping(60_000)).toBe(true);
  });

  it("rejects an order below the free-shipping threshold", () => {
    expect(qualifiesForFreeShipping(49_000)).toBe(false);
  });

  it("grants priority shipping when both eligibility conditions are true", () => {
    expect(qualifiesForPriorityShipping(true, 120_000)).toBe(true);
  });

  it("rejects priority shipping when both eligibility conditions are false", () => {
    expect(qualifiesForPriorityShipping(false, 60_000)).toBe(false);
  });

  it("confirms an order when payment and stock are both ready", () => {
    expect(canConfirmOrder(true, true)).toBe(true);
  });

  it("rejects an order when payment and stock are both unavailable", () => {
    expect(canConfirmOrder(false, false)).toBe(false);
  });
});
