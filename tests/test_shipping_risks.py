import math

from shipping import (
    can_confirm_order,
    is_invalid_order_total,
    qualifies_for_free_shipping,
    qualifies_for_priority_shipping,
)


def test_order_at_threshold_gets_free_shipping() -> None:
    assert qualifies_for_free_shipping(50_000) is True


def test_vip_below_amount_threshold_gets_priority_shipping() -> None:
    assert qualifies_for_priority_shipping(True, 60_000) is True


def test_non_vip_above_amount_threshold_gets_priority_shipping() -> None:
    assert qualifies_for_priority_shipping(False, 120_000) is True


def test_paid_order_without_stock_cannot_be_confirmed() -> None:
    assert can_confirm_order(True, False) is False


def test_unpaid_order_with_stock_cannot_be_confirmed() -> None:
    assert can_confirm_order(False, True) is False


def test_negative_order_total_is_invalid() -> None:
    assert is_invalid_order_total(-1_000) is True


def test_non_finite_order_total_is_invalid() -> None:
    assert is_invalid_order_total(math.nan) is True
