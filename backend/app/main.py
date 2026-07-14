"""HTTP boundary for exercising the AdMarket policies from the demo UI."""

from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.core.admarket_policy import (
    can_finalize_contract,
    can_manage_company,
    can_participate_in_bidding,
    is_invalid_budget,
)

app = FastAPI(
    title="AdMarket Mutation Demo API",
    version="0.1.0",
    description="Runs the same policies that pytest and Mutmut verify.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:4173",
        "http://localhost:4173",
        "http://127.0.0.1:5173",
        "http://localhost:5173",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class BiddingRequest(BaseModel):
    days_remaining: int


class BiddingResponse(BaseModel):
    eligible: bool


class CompanyManagementRequest(BaseModel):
    is_master: bool
    is_admin: bool


class CompanyManagementResponse(BaseModel):
    allowed: bool


class ContractFinalizationRequest(BaseModel):
    requester_agreed: bool
    partner_agreed: bool


class ContractFinalizationResponse(BaseModel):
    finalizable: bool


SpecialBudget = Literal["NaN", "Infinity", "-Infinity"]


class BudgetValidationRequest(BaseModel):
    budget: float | SpecialBudget


class BudgetValidationResponse(BaseModel):
    invalid: bool


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/policies/bidding", response_model=BiddingResponse)
def evaluate_bidding(request: BiddingRequest) -> BiddingResponse:
    return BiddingResponse(
        eligible=can_participate_in_bidding(request.days_remaining),
    )


@app.post(
    "/api/policies/company-management",
    response_model=CompanyManagementResponse,
)
def evaluate_company_management(
    request: CompanyManagementRequest,
) -> CompanyManagementResponse:
    return CompanyManagementResponse(
        allowed=can_manage_company(request.is_master, request.is_admin),
    )


@app.post(
    "/api/policies/contract-finalization",
    response_model=ContractFinalizationResponse,
)
def evaluate_contract_finalization(
    request: ContractFinalizationRequest,
) -> ContractFinalizationResponse:
    return ContractFinalizationResponse(
        finalizable=can_finalize_contract(
            request.requester_agreed,
            request.partner_agreed,
        ),
    )


@app.post(
    "/api/policies/budget-validation",
    response_model=BudgetValidationResponse,
)
def evaluate_budget_validation(
    request: BudgetValidationRequest,
) -> BudgetValidationResponse:
    budget = request.budget
    if isinstance(budget, str):
        budget = {
            "NaN": float("nan"),
            "Infinity": float("inf"),
            "-Infinity": float("-inf"),
        }[budget]
    return BudgetValidationResponse(invalid=is_invalid_budget(budget))

