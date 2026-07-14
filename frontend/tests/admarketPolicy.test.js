import { describe, expect, it } from "vitest";

import {
  canFinalizeContract,
  canManageCompany,
  canParticipateInBidding,
  isInvalidBudget,
} from "../src/domain/admarketPolicy.js";


describe("AdMarket frontend policy", () => {
  describe("bidding closing-day boundary", () => {
    it.each([
      { daysRemaining: -1, expected: false, caseName: "after the deadline" },
      { daysRemaining: 0, expected: true, caseName: "on the closing day" },
      { daysRemaining: 1, expected: true, caseName: "before the deadline" },
    ])("returns $expected $caseName", ({ daysRemaining, expected }) => {
      expect(canParticipateInBidding(daysRemaining)).toBe(expected);
    });
  });

  describe("company management OR decision table", () => {
    it.each([
      { isMaster: false, isAdmin: false, expected: false },
      { isMaster: true, isAdmin: false, expected: true },
      { isMaster: false, isAdmin: true, expected: true },
      { isMaster: true, isAdmin: true, expected: true },
    ])(
      "master=$isMaster admin=$isAdmin returns $expected",
      ({ isMaster, isAdmin, expected }) => {
        expect(canManageCompany(isMaster, isAdmin)).toBe(expected);
      },
    );
  });

  describe("contract finalization AND state table", () => {
    it.each([
      { requesterAgreed: false, partnerAgreed: false, expected: false },
      { requesterAgreed: true, partnerAgreed: false, expected: false },
      { requesterAgreed: false, partnerAgreed: true, expected: false },
      { requesterAgreed: true, partnerAgreed: true, expected: true },
    ])(
      "requester=$requesterAgreed partner=$partnerAgreed returns $expected",
      ({ requesterAgreed, partnerAgreed, expected }) => {
        expect(canFinalizeContract(requesterAgreed, partnerAgreed)).toBe(expected);
      },
    );
  });

  describe("positive finite budget contract", () => {
    it.each([
      { budget: 100_000, expected: false, caseName: "ordinary positive" },
      { budget: 0.01, expected: false, caseName: "smallest supported positive" },
      { budget: 0, expected: true, caseName: "zero" },
      { budget: -1, expected: true, caseName: "negative" },
      { budget: Number.NaN, expected: true, caseName: "NaN" },
      { budget: Number.POSITIVE_INFINITY, expected: true, caseName: "positive infinity" },
      { budget: Number.NEGATIVE_INFINITY, expected: true, caseName: "negative infinity" },
    ])("marks $caseName invalid=$expected", ({ budget, expected }) => {
      expect(isInvalidBudget(budget)).toBe(expected);
    });
  });
});
