import math


def can_participate_in_bidding(days_remaining: int) -> bool:
    return days_remaining >= 0


def can_manage_company(is_master: bool, is_admin: bool) -> bool:
    return is_master or is_admin


def can_finalize_contract(requester_agreed: bool, partner_agreed: bool) -> bool:
    return requester_agreed and partner_agreed


def is_invalid_budget(budget: float) -> bool:
    return not math.isfinite(budget) or budget <= 0
