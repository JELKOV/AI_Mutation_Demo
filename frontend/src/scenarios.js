const SCENARIO_DETECTION_STAGE = {
  boundary: 2,
  priority: 3,
  confirmation: 4,
  validation: 5,
};

const FALLBACK_KILLING_TESTS = {
  boundary: "stage 2: exact boundary accepts an order at exactly the free-shipping threshold",
  priority: "stage 3: priority-shipping OR combinations grants priority shipping when VIP status only satisfies the rule",
  confirmation: "stage 4: order-confirmation AND combinations rejects confirmation when only payment is ready",
  validation: "stage 5: invalid-input validation rejects a negative amount",
};

const createScenarioStatuses = (stage) => Object.fromEntries(
  Object.entries(SCENARIO_DETECTION_STAGE).map(([key, detectionStage]) => [
    key,
    stage >= detectionStage ? "Killed" : key === "validation" ? "NoCoverage" : "Survived",
  ]),
);

const createScenarioEvidence = (stage) => Object.fromEntries(
  Object.entries(SCENARIO_DETECTION_STAGE).map(([key, detectionStage]) => [
    key,
    {
      coveredBy: [],
      killedBy: stage >= detectionStage ? [FALLBACK_KILLING_TESTS[key]] : [],
    },
  ]),
);

const createFallback = (stage) => {
  const valid = 5;
  const killed = stage;
  const noCoverage = stage < 5 ? 1 : 0;
  const survived = valid - killed - noCoverage;
  const covered = killed + survived;

  return {
    source: "fallback",
    valid,
    ignored: 32,
    killed,
    survived,
    noCoverage,
    covered,
    coverage: Math.round((covered / valid) * 100),
    score: Math.round((killed / valid) * 100),
    businessRisksDetected: stage - 1,
    scenarioStatuses: createScenarioStatuses(stage),
    scenarioEvidence: createScenarioEvidence(stage),
  };
};

const createSuite = (stage, label, title, description) => ({
  stage,
  label,
  title,
  description,
  command: `npm run mutation:stage${stage}`,
  reportName: `stage${stage}`,
  fallback: createFallback(stage),
});

export const SUITES = {
  stage1: createSuite(
    1,
    "1 · 대표값",
    "대표 예시",
    "성공·실패의 대표값만 확인합니다.",
  ),
  stage2: createSuite(
    2,
    "2 · 경계값",
    "정확한 경계",
    "무료 배송 기준과 정확히 같은 값을 추가합니다.",
  ),
  stage3: createSuite(
    3,
    "3 · OR",
    "OR 결정표",
    "두 조건 중 하나만 참인 조합을 채웁니다.",
  ),
  stage4: createSuite(
    4,
    "4 · AND",
    "AND 상태표",
    "두 상태 중 하나만 준비된 조합을 채웁니다.",
  ),
  stage5: createSuite(
    5,
    "5 · 입력",
    "입력 계약",
    "음수·NaN·무한대와 정상값의 계약을 검증합니다.",
  ),
};

export const SCENARIOS = [
  {
    key: "boundary",
    number: "01",
    navLabel: "배송 경계",
    category: "BOUNDARY VALUE",
    title: "무료 배송 경계값",
    rule: "주문 금액이 50,000원 이상이면 무료 배송",
    mutator: "EqualityOperator",
    source: "shipping.js:9",
    original: "orderTotal >= 50_000",
    mutated: "orderTotal > 50_000",
    reportMatch: "orderTotal > FREE_SHIPPING_THRESHOLD",
    additionalMutant: {
      mutated: "orderTotal < 50_000",
      explanation: "같은 식에서 생성된 조건 반전 변이는 1단계 대표값 테스트도 발견합니다.",
    },
    tests: [
      { introducedAt: 1, input: "49,000원", label: "대표 기준 아래", normal: "통과", mutation: "놓침" },
      { introducedAt: 1, input: "60,000원", label: "대표 기준 위", normal: "통과", mutation: "놓침" },
      { introducedAt: 2, input: "50,000원", label: "정확한 경계", normal: "통과", mutation: "발견" },
    ],
  },
  {
    key: "priority",
    number: "02",
    navLabel: "OR 조건",
    category: "CONDITION COMBINATION",
    title: "VIP 익일 배송 조건",
    rule: "VIP 회원이거나 100,000원 이상 주문이면 익일 배송",
    mutator: "LogicalOperator",
    source: "shipping.js:12",
    original: "isVip || orderTotal >= 100_000",
    mutated: "isVip && orderTotal >= 100_000",
    reportMatch: "isVip && orderTotal >= PRIORITY_SHIPPING_THRESHOLD",
    tests: [
      { introducedAt: 1, input: "VIP · 120,000원", label: "둘 다 충족", normal: "통과", mutation: "놓침" },
      { introducedAt: 1, input: "일반 · 60,000원", label: "둘 다 미충족", normal: "통과", mutation: "놓침" },
      { introducedAt: 3, input: "VIP · 60,000원", label: "VIP만 충족", normal: "통과", mutation: "발견" },
      { introducedAt: 3, input: "일반 · 120,000원", label: "금액만 충족", normal: "통과", mutation: "발견" },
    ],
  },
  {
    key: "confirmation",
    number: "03",
    navLabel: "AND 조건",
    category: "STATE COMBINATION",
    title: "주문 확정 상태",
    rule: "결제가 완료되고 재고가 있을 때만 주문 확정",
    mutator: "LogicalOperator",
    source: "shipping.js:15",
    original: "paymentCompleted && stockAvailable",
    mutated: "paymentCompleted || stockAvailable",
    reportMatch: "paymentCompleted || stockAvailable",
    tests: [
      { introducedAt: 1, input: "결제 완료 · 재고 있음", label: "둘 다 준비", normal: "통과", mutation: "놓침" },
      { introducedAt: 1, input: "결제 대기 · 품절", label: "둘 다 미준비", normal: "통과", mutation: "놓침" },
      { introducedAt: 4, input: "결제 완료 · 품절", label: "결제만 준비", normal: "통과", mutation: "발견" },
      { introducedAt: 4, input: "결제 대기 · 재고 있음", label: "재고만 준비", normal: "통과", mutation: "발견" },
    ],
  },
  {
    key: "validation",
    number: "04",
    navLabel: "입력 검증",
    category: "ERROR HANDLING",
    title: "비정상 금액 차단",
    rule: "숫자가 아니거나 음수인 주문 금액은 처리하지 않음",
    mutator: "LogicalOperator",
    source: "shipping.js:6",
    original: "!Number.isFinite(orderTotal) || orderTotal < 0",
    mutated: "!Number.isFinite(orderTotal) && orderTotal < 0",
    reportMatch: "!Number.isFinite(orderTotal) && orderTotal < 0",
    tests: [
      {
        introducedAt: 1,
        removedAfter: 4,
        input: "비정상 금액",
        label: "테스트 호출 없음",
        normal: "미실행",
        mutation: "미실행",
      },
      { introducedAt: 5, input: "-1원", label: "유한한 음수", normal: "통과", mutation: "발견" },
      { introducedAt: 5, input: "NaN", label: "숫자가 아님", normal: "통과", mutation: "발견" },
      { introducedAt: 5, input: "+Infinity", label: "유한수가 아님", normal: "통과", mutation: "발견" },
      { introducedAt: 5, input: "-Infinity", label: "계약 보강", normal: "통과", mutation: "동일" },
      { introducedAt: 5, input: "0원", label: "정상 최솟값", normal: "통과", mutation: "동일" },
    ],
  },
];

export const STATUS_META = {
  Killed: {
    label: "KILLED",
    display: "발견",
    short: "제거",
    description: "테스트가 변경된 동작을 발견했습니다.",
    className: "killed",
  },
  Survived: {
    label: "SURVIVED",
    display: "놓침",
    short: "생존",
    description: "코드는 실행됐지만 테스트가 차이를 놓쳤습니다.",
    className: "survived",
  },
  NoCoverage: {
    label: "NO COVERAGE",
    display: "미실행",
    short: "미실행",
    description: "해당 코드가 테스트에서 한 번도 실행되지 않았습니다.",
    className: "no-coverage",
  },
  Timeout: {
    label: "TIMEOUT",
    display: "시간초과 감지",
    short: "시간초과",
    description: "변이 실행이 시간초과되어 탐지된 것으로 계산합니다.",
    className: "timeout",
  },
};
