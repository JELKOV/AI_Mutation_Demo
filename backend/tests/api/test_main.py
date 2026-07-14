from collections.abc import AsyncIterator

import httpx
import pytest

from app.main import app

pytestmark = pytest.mark.anyio


@pytest.fixture
def anyio_backend() -> str:
    return "asyncio"


@pytest.fixture
async def client() -> AsyncIterator[httpx.AsyncClient]:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as test_client:
        yield test_client


async def test_health(client: httpx.AsyncClient) -> None:
    response = await client.get("/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


@pytest.mark.parametrize(
    ("days_remaining", "expected"),
    [
        pytest.param(-1, False, id="day-after-deadline"),
        pytest.param(0, True, id="closing-day"),
        pytest.param(1, True, id="day-before-deadline"),
    ],
)
async def test_bidding_endpoint_boundary(
    client: httpx.AsyncClient,
    days_remaining: int,
    expected: bool,
) -> None:
    response = await client.post(
        "/api/policies/bidding",
        json={"days_remaining": days_remaining},
    )

    assert response.status_code == 200
    assert response.json() == {"eligible": expected}


@pytest.mark.parametrize(
    ("is_master", "is_admin", "expected"),
    [
        pytest.param(False, False, False, id="neither-role"),
        pytest.param(True, False, True, id="master-only"),
        pytest.param(False, True, True, id="admin-only"),
        pytest.param(True, True, True, id="both-roles"),
    ],
)
async def test_company_management_endpoint_or_table(
    client: httpx.AsyncClient,
    is_master: bool,
    is_admin: bool,
    expected: bool,
) -> None:
    response = await client.post(
        "/api/policies/company-management",
        json={"is_master": is_master, "is_admin": is_admin},
    )

    assert response.status_code == 200
    assert response.json() == {"allowed": expected}


@pytest.mark.parametrize(
    ("requester_agreed", "partner_agreed", "expected"),
    [
        pytest.param(False, False, False, id="neither-party"),
        pytest.param(True, False, False, id="requester-only"),
        pytest.param(False, True, False, id="partner-only"),
        pytest.param(True, True, True, id="both-parties"),
    ],
)
async def test_contract_finalization_endpoint_and_table(
    client: httpx.AsyncClient,
    requester_agreed: bool,
    partner_agreed: bool,
    expected: bool,
) -> None:
    response = await client.post(
        "/api/policies/contract-finalization",
        json={
            "requester_agreed": requester_agreed,
            "partner_agreed": partner_agreed,
        },
    )

    assert response.status_code == 200
    assert response.json() == {"finalizable": expected}


@pytest.mark.parametrize(
    ("budget", "expected"),
    [
        pytest.param(100_000.0, False, id="ordinary-positive"),
        pytest.param(0.01, False, id="smallest-demo-positive"),
        pytest.param(0.0, True, id="zero"),
        pytest.param(-1.0, True, id="negative"),
        pytest.param("NaN", True, id="not-a-number"),
        pytest.param("Infinity", True, id="positive-infinity"),
        pytest.param("-Infinity", True, id="negative-infinity"),
    ],
)
async def test_budget_validation_endpoint_input_contract(
    client: httpx.AsyncClient,
    budget: float | str,
    expected: bool,
) -> None:
    response = await client.post(
        "/api/policies/budget-validation",
        json={"budget": budget},
    )

    assert response.status_code == 200
    assert response.json() == {"invalid": expected}


async def test_missing_policy_input_is_rejected(client: httpx.AsyncClient) -> None:
    response = await client.post("/api/policies/bidding", json={})

    assert response.status_code == 422
