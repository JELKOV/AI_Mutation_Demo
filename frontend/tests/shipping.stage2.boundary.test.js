import { describe, expect, it } from "vitest";

import { qualifiesForFreeShipping } from "../src/domain/shipping.js";


describe("stage 2: exact boundary", () => {
  it("accepts an order at exactly the free-shipping threshold", () => {
    expect(qualifiesForFreeShipping(50_000)).toBe(true);
  });
});
