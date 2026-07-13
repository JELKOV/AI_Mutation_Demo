import pytest

from shipping import (
    can_confirm_order,
    qualifies_for_free_shipping,
    qualifies_for_priority_shipping,
)


@pytest.mark.parametrize(
    ("order_total", "expected"),
    [
        pytest.param(49_000, False, id="representative-below-threshold"),
        pytest.param(60_000, True, id="representative-above-threshold"),
    ],
)
def test_free_shipping_representative_examples(order_total: int, expected: bool) -> None:
    assert qualifies_for_free_shipping(order_total) is expected


@pytest.mark.parametrize(
    ("is_vip", "order_total", "expected"),
    [
        pytest.param(False, 60_000, False, id="neither-condition"),
        pytest.param(True, 120_000, True, id="both-conditions"),
    ],
)
def test_priority_shipping_representative_examples(
    is_vip: bool,
    order_total: int,
    expected: bool,
) -> None:
    assert qualifies_for_priority_shipping(is_vip, order_total) is expected


@pytest.mark.parametrize(
    ("payment_completed", "stock_available", "expected"),
    [
        pytest.param(False, False, False, id="neither-ready"),
        pytest.param(True, True, True, id="both-ready"),
    ],
)
def test_order_confirmation_representative_examples(
    payment_completed: bool,
    stock_available: bool,
    expected: bool,
) -> None:
    assert can_confirm_order(payment_completed, stock_available) is expected
