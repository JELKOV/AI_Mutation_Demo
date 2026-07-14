/**
 * AdMarket mutation-lab policies.
 *
 * The browser and FastAPI implement the same four business sentences so the
 * runtime screen can expose a contract mismatch immediately. Keep these
 * functions pure: Stryker can then mutate one rule at a time without network
 * or UI state obscuring the result.
 */
export function canParticipateInBidding(daysRemaining) {
  return daysRemaining >= 0;
}

export function canManageCompany(isMaster, isAdmin) {
  return isMaster || isAdmin;
}

export function canFinalizeContract(requesterAgreed, partnerAgreed) {
  return requesterAgreed && partnerAgreed;
}

export function isInvalidBudget(budget) {
  return !Number.isFinite(budget) || budget <= 0;
}
