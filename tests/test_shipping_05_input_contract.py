import math

import pytest

from shipping import is_invalid_order_total


@pytest.mark.parametrize(
    "order_total",
    [
        pytest.param(-1.0, id="negative"),
        pytest.param(math.nan, id="not-a-number"),
        pytest.param(math.inf, id="positive-infinity"),
        pytest.param(-math.inf, id="negative-infinity"),
    ],
)
def test_non_processable_order_totals_are_invalid(order_total: float) -> None:
    assert is_invalid_order_total(order_total) is True


@pytest.mark.parametrize(
    "order_total",
    [
        pytest.param(0.0, id="zero"),
        pytest.param(50_000.0, id="ordinary-finite-value"),
    ],
)
def test_processable_order_totals_are_valid(order_total: float) -> None:
    assert is_invalid_order_total(order_total) is False
