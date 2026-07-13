from shipping import (
    can_confirm_order,
    qualifies_for_free_shipping,
    qualifies_for_priority_shipping,
)


def test_order_above_threshold_gets_free_shipping() -> None:
    assert qualifies_for_free_shipping(60_000) is True


def test_order_below_threshold_pays_shipping() -> None:
    assert qualifies_for_free_shipping(49_000) is False


def test_priority_shipping_when_both_conditions_are_true() -> None:
    assert qualifies_for_priority_shipping(True, 120_000) is True


def test_priority_shipping_when_both_conditions_are_false() -> None:
    assert qualifies_for_priority_shipping(False, 60_000) is False


def test_order_confirmation_when_payment_and_stock_are_ready() -> None:
    assert can_confirm_order(True, True) is True


def test_order_rejection_when_payment_and_stock_are_unavailable() -> None:
    assert can_confirm_order(False, False) is False
