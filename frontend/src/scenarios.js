export const SUITES = {
  basic: {
    label: "기본 테스트만",
    fallback: {
      killed: 1,
      survived: 3,
      noCoverage: 1,
      score: 20,
      scenarioStatuses: {
        boundary: "Survived",
        priority: "Survived",
        confirmation: "Survived",
        validation: "NoCoverage",
      },
    },
  },
  hardened: {
    label: "위험 테스트 추가",
    fallback: {
      killed: 5,
      survived: 0,
      noCoverage: 0,
      score: 100,
      scenarioStatuses: {
        boundary: "Killed",
        priority: "Killed",
        confirmation: "Killed",
        validation: "Killed",
      },
    },
  },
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
    tests: {
      basic: [
        { input: "49,000원", label: "기준 아래", normal: "통과", mutation: "놓침" },
        { input: "60,000원", label: "기준 위", normal: "통과", mutation: "놓침" },
      ],
      hardened: [
        { input: "49,000원", label: "기준 아래", normal: "통과", mutation: "놓침" },
        { input: "50,000원", label: "정확한 경계", normal: "통과", mutation: "발견" },
        { input: "60,000원", label: "기준 위", normal: "통과", mutation: "놓침" },
      ],
    },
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
    tests: {
      basic: [
        { input: "VIP · 120,000원", label: "둘 다 충족", normal: "통과", mutation: "놓침" },
        { input: "일반 · 60,000원", label: "둘 다 미충족", normal: "통과", mutation: "놓침" },
      ],
      hardened: [
        { input: "VIP · 60,000원", label: "VIP만 충족", normal: "통과", mutation: "발견" },
        { input: "일반 · 120,000원", label: "금액만 충족", normal: "통과", mutation: "발견" },
        { input: "일반 · 60,000원", label: "둘 다 미충족", normal: "통과", mutation: "놓침" },
      ],
    },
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
    tests: {
      basic: [
        { input: "결제 완료 · 재고 있음", label: "둘 다 준비", normal: "통과", mutation: "놓침" },
        { input: "결제 대기 · 품절", label: "둘 다 미준비", normal: "통과", mutation: "놓침" },
      ],
      hardened: [
        { input: "결제 완료 · 품절", label: "재고만 없음", normal: "통과", mutation: "발견" },
        { input: "결제 대기 · 재고 있음", label: "결제만 미완료", normal: "통과", mutation: "발견" },
        { input: "결제 완료 · 재고 있음", label: "둘 다 준비", normal: "통과", mutation: "놓침" },
      ],
    },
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
    tests: {
      basic: [
        { input: "비정상 금액", label: "테스트 호출 없음", normal: "미실행", mutation: "미실행" },
      ],
      hardened: [
        { input: "-1,000원", label: "음수 금액", normal: "통과", mutation: "발견" },
        { input: "NaN", label: "숫자가 아님", normal: "통과", mutation: "발견" },
      ],
    },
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
};
