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
