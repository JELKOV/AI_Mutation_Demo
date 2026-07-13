import pytest

from shipping import can_confirm_order


@pytest.mark.parametrize(
    ("payment_completed", "stock_available"),
    [
        pytest.param(True, False, id="payment-only"),
        pytest.param(False, True, id="stock-only"),
    ],
)
def test_order_cannot_be_confirmed_when_exactly_one_state_is_ready(
    payment_completed: bool,
    stock_available: bool,
) -> None:
    assert can_confirm_order(payment_completed, stock_available) is False
