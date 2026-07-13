import { describe, expect, it } from "vitest";

import {
  canFinalizeContract,
  canManageCompany,
  canParticipateInBidding,
  isInvalidBudget,
} from "./admarket-policy";

describe("AdMarket policy mutation example", () => {
  it.each([
    [-1, false],
    [0, true],
    [1, true],
  ])("treats closing-day offset %s as participation=%s", (daysRemaining, expected) => {
    expect(canParticipateInBidding(daysRemaining)).toBe(expected);
  });

  it.each([
    [false, false, false],
    [true, false, true],
    [false, true, true],
    [true, true, true],
  ])("evaluates master=%s and admin=%s as manageable=%s", (master, admin, expected) => {
    expect(canManageCompany(master, admin)).toBe(expected);
  });

  it.each([
    [false, false, false],
    [true, false, false],
    [false, true, false],
    [true, true, true],
  ])(
    "evaluates requester=%s and partner=%s agreement as finalizable=%s",
    (requester, partner, expected) => {
      expect(canFinalizeContract(requester, partner)).toBe(expected);
    },
  );

  it.each([
    [100_000, false],
    [0.01, false],
    [0, true],
    [-1, true],
    [Number.NaN, true],
    [Number.POSITIVE_INFINITY, true],
    [Number.NEGATIVE_INFINITY, true],
  ])("evaluates budget %s as invalid=%s", (budget, expected) => {
    expect(isInvalidBudget(budget)).toBe(expected);
  });
});
