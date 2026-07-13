import pytest

from shipping import qualifies_for_free_shipping


CONTRACT_FREE_SHIPPING_THRESHOLD = 50_000


@pytest.mark.parametrize(
    ("order_total", "expected"),
    [
        pytest.param(CONTRACT_FREE_SHIPPING_THRESHOLD - 1, False, id="just-below"),
        pytest.param(CONTRACT_FREE_SHIPPING_THRESHOLD, True, id="at-threshold"),
        pytest.param(CONTRACT_FREE_SHIPPING_THRESHOLD + 1, True, id="just-above"),
    ],
)
def test_free_shipping_boundary_values(order_total: int, expected: bool) -> None:
    assert qualifies_for_free_shipping(order_total) is expected
