import math

import pytest

from app.core.mutation_demo.admarket_policy import (
    can_finalize_contract,
    can_manage_company,
    can_participate_in_bidding,
    is_invalid_budget,
)


@pytest.mark.parametrize(
    ("days_remaining", "expected"),
    [
        pytest.param(-1, False, id="day-after-deadline"),
        pytest.param(0, True, id="closing-day"),
        pytest.param(1, True, id="day-before-deadline"),
    ],
)
def test_bidding_participation_around_closing_day(
    days_remaining: int,
    expected: bool,
) -> None:
    assert can_participate_in_bidding(days_remaining) is expected


@pytest.mark.parametrize(
    ("is_master", "is_admin", "expected"),
    [
        pytest.param(False, False, False, id="neither-role"),
        pytest.param(True, False, True, id="master-only"),
        pytest.param(False, True, True, id="admin-only"),
        pytest.param(True, True, True, id="both-roles"),
    ],
)
def test_company_management_permission_table(
    is_master: bool,
    is_admin: bool,
    expected: bool,
) -> None:
    assert can_manage_company(is_master, is_admin) is expected


@pytest.mark.parametrize(
    ("requester_agreed", "partner_agreed", "expected"),
    [
        pytest.param(False, False, False, id="neither-party"),
        pytest.param(True, False, False, id="requester-only"),
        pytest.param(False, True, False, id="partner-only"),
        pytest.param(True, True, True, id="both-parties"),
    ],
)
def test_contract_finalization_state_table(
    requester_agreed: bool,
    partner_agreed: bool,
    expected: bool,
) -> None:
    assert can_finalize_contract(requester_agreed, partner_agreed) is expected


@pytest.mark.parametrize(
    ("budget", "expected"),
    [
        pytest.param(100_000.0, False, id="ordinary-positive"),
        pytest.param(0.01, False, id="small-positive"),
        pytest.param(0.0, True, id="zero"),
        pytest.param(-1.0, True, id="negative"),
        pytest.param(math.nan, True, id="not-a-number"),
        pytest.param(math.inf, True, id="positive-infinity"),
        pytest.param(-math.inf, True, id="negative-infinity"),
    ],
)
def test_budget_input_contract(budget: float, expected: bool) -> None:
    assert is_invalid_budget(budget) is expected
