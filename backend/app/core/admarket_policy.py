"""Small, deterministic policies used by the mutation-testing lab."""

import math


def can_participate_in_bidding(days_remaining: int) -> bool:
    # The closing day (zero) is still inside the bidding window.
    return days_remaining >= 0


def can_manage_company(is_master: bool, is_admin: bool) -> bool:
    # Either management role grants access.
    return is_master or is_admin


def can_finalize_contract(requester_agreed: bool, partner_agreed: bool) -> bool:
    # A contract is final only after both parties agree.
    return requester_agreed and partner_agreed


def is_invalid_budget(budget: float) -> bool:
    # The input contract accepts only positive, finite amounts.
    return not math.isfinite(budget) or budget <= 0

