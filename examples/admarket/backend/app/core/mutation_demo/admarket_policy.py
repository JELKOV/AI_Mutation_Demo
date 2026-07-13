"""Synthetic policies showing how the basic lab maps to the backend layout."""

import math


def can_participate_in_bidding(days_remaining: int) -> bool:
    """Allow participation through the closing day."""
    return days_remaining >= 0


def can_manage_company(is_master: bool, is_admin: bool) -> bool:
    """Allow either management role to manage the company."""
    return is_master or is_admin


def can_finalize_contract(requester_agreed: bool, partner_agreed: bool) -> bool:
    """Require both contract parties to agree."""
    return requester_agreed and partner_agreed


def is_invalid_budget(budget: float) -> bool:
    """Reject a budget unless it is a positive finite amount."""
    return not math.isfinite(budget) or budget <= 0
