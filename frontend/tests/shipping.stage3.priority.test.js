import { describe, expect, it } from "vitest";

import { qualifiesForPriorityShipping } from "../src/domain/shipping.js";


describe("stage 3: priority-shipping OR combinations", () => {
  it.each([
    ["VIP status only", true, 60_000],
    ["order amount only", false, 120_000],
  ])("grants priority shipping when %s satisfies the rule", (_caseName, isVip, orderTotal) => {
    expect(qualifiesForPriorityShipping(isVip, orderTotal)).toBe(true);
  });
});
