import {
  canFinalizeContract,
  canManageCompany,
  canParticipateInBidding,
  isInvalidBudget,
} from "../domain/admarketPolicy.js";


// These intentionally wrong expressions are presentation-only probes. The runtime API
// and the Stryker target continue to use the production policies under src/domain.
const EVALUATORS = Object.freeze({
  bidding: {
    normal: ({ daysRemaining }) => canParticipateInBidding(daysRemaining),
    mutant: ({ daysRemaining }) => daysRemaining > 0,
  },
  company: {
    normal: ({ isMaster, isAdmin }) => canManageCompany(isMaster, isAdmin),
    mutant: ({ isMaster, isAdmin }) => isMaster && isAdmin,
  },
  contract: {
    normal: ({ requesterAgreed, partnerAgreed }) => (
      canFinalizeContract(requesterAgreed, partnerAgreed)
    ),
    mutant: ({ requesterAgreed, partnerAgreed }) => requesterAgreed || partnerAgreed,
  },
  budget: {
    normal: ({ budget }) => isInvalidBudget(budget),
    mutant: ({ budget }) => !Number.isFinite(budget) && budget <= 0,
  },
});

export const REPRESENTATIVE_CASES = Object.freeze({
  bidding: {
    same: {
      label: "마감 1일 전",
      inputLabel: "daysRemaining = 1",
      input: { daysRemaining: 1 },
      expectedNormal: true,
      expectedMutant: true,
    },
    different: {
      label: "마감 당일",
      inputLabel: "daysRemaining = 0",
      input: { daysRemaining: 0 },
      expectedNormal: true,
      expectedMutant: false,
    },
  },
  company: {
    same: {
      label: "두 역할 모두 보유",
      inputLabel: "Master = true, Admin = true",
      input: { isMaster: true, isAdmin: true },
      expectedNormal: true,
      expectedMutant: true,
    },
    different: {
      label: "Master 역할만 보유",
      inputLabel: "Master = true, Admin = false",
      input: { isMaster: true, isAdmin: false },
      expectedNormal: true,
      expectedMutant: false,
    },
  },
  contract: {
    same: {
      label: "양쪽 모두 미동의",
      inputLabel: "요청자 = false, 파트너 = false",
      input: { requesterAgreed: false, partnerAgreed: false },
      expectedNormal: false,
      expectedMutant: false,
    },
    different: {
      label: "요청자만 동의",
      inputLabel: "요청자 = true, 파트너 = false",
      input: { requesterAgreed: true, partnerAgreed: false },
      expectedNormal: false,
      expectedMutant: true,
    },
  },
  budget: {
    same: {
      label: "정상 최소 양수",
      inputLabel: "budget = 0.01",
      input: { budget: 0.01 },
      expectedNormal: false,
      expectedMutant: false,
    },
    different: {
      label: "허용되지 않는 0원",
      inputLabel: "budget = 0",
      input: { budget: 0 },
      expectedNormal: true,
      expectedMutant: false,
    },
  },
});

export const evaluateRepresentativeComparison = (scenarioKey, input) => {
  const evaluator = EVALUATORS[scenarioKey];
  if (!evaluator) throw new Error(`Unknown representative scenario: ${scenarioKey}`);

  const normal = evaluator.normal(input);
  const mutant = evaluator.mutant(input);
  return {
    normal,
    mutant,
    differs: normal !== mutant,
  };
};
