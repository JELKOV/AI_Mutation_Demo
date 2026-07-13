import { describe, expect, it } from "vitest";

import { canConfirmOrder } from "../src/domain/shipping.js";


describe("stage 4: order-confirmation AND combinations", () => {
  it.each([
    ["payment", true, false],
    ["stock", false, true],
  ])("rejects confirmation when only %s is ready", (_caseName, paymentCompleted, stockAvailable) => {
    expect(canConfirmOrder(paymentCompleted, stockAvailable)).toBe(false);
  });
});
