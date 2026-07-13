import pytest

from shipping import qualifies_for_priority_shipping


CONTRACT_PRIORITY_SHIPPING_THRESHOLD = 100_000


@pytest.mark.parametrize(
    ("is_vip", "order_total", "expected"),
    [
        pytest.param(True, CONTRACT_PRIORITY_SHIPPING_THRESHOLD - 1, True, id="vip-only"),
        pytest.param(
            False,
            CONTRACT_PRIORITY_SHIPPING_THRESHOLD - 1,
            False,
            id="non-vip-just-below-amount",
        ),
        pytest.param(
            False,
            CONTRACT_PRIORITY_SHIPPING_THRESHOLD,
            True,
            id="amount-only-at-threshold",
        ),
        pytest.param(
            False,
            CONTRACT_PRIORITY_SHIPPING_THRESHOLD + 1,
            True,
            id="amount-only-above-threshold",
        ),
    ],
)
def test_priority_shipping_decision_table_around_amount_threshold(
    is_vip: bool,
    order_total: int,
    expected: bool,
) -> None:
    assert qualifies_for_priority_shipping(is_vip, order_total) is expected
