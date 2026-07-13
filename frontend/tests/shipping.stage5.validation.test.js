import { describe, expect, it } from "vitest";

import { isInvalidOrderTotal } from "../src/domain/shipping.js";


describe("stage 5: invalid-input validation", () => {
  it.each([
    ["a negative amount", -1_000],
    ["NaN", Number.NaN],
    ["positive infinity", Number.POSITIVE_INFINITY],
    ["negative infinity", Number.NEGATIVE_INFINITY],
  ])("rejects %s", (_caseName, orderTotal) => {
    expect(isInvalidOrderTotal(orderTotal)).toBe(true);
  });

  it.each([
    ["zero", 0],
    ["a finite positive amount", 50_000],
  ])("accepts %s", (_caseName, orderTotal) => {
    expect(isInvalidOrderTotal(orderTotal)).toBe(false);
  });
});
