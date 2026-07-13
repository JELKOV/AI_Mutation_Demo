/**
 * Synthetic policies used only to show how the basic lab maps to the FE layout.
 * These are not copied from the AdMarket production repository.
 */
export const canParticipateInBidding = (daysRemaining: number): boolean =>
  daysRemaining >= 0;

export const canManageCompany = (isMaster: boolean, isAdmin: boolean): boolean =>
  isMaster || isAdmin;

export const canFinalizeContract = (
  requesterAgreed: boolean,
  partnerAgreed: boolean,
): boolean => requesterAgreed && partnerAgreed;

export const isInvalidBudget = (budget: number): boolean =>
  !Number.isFinite(budget) || budget <= 0;
