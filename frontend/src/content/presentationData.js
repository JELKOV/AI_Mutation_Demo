export const APP_TABS = [
  {
    id: "presentation",
    label: "발표 화면",
    description: "화면 공유용 발표 슬라이드",
  },
  {
    id: "tools",
    label: "Mutation 도구",
    description: "StrykerJS와 Mutmut의 동작 시각화",
  },
  {
    id: "actual-test",
    label: "실제 테스트",
    description: "대표 변이 실습과 실제 Mutation 리포트 확인",
  },
];

export const PRESENTATION_SLIDES = [
  {
    id: "opening",
    number: "01",
    label: "시작 · OPENING",
    layout: "quote",
    title: "테스트가 모두 통과해도,",
    emphasis: "테스트가 결함을 잡아낸다는 보장은 없습니다.",
    supporting:
      "오늘은 테스트 실행 여부가 아니라, 잘못된 구현을 실제로 거부하는지를 확인합니다.",
    speakerPrompt:
      "발표의 시작은 '현재 테스트가 초록색인가'가 아니라 '잘못된 코드를 넣었을 때 빨간색이 되는가'라는 질문입니다.",
  },
  {
    id: "problem",
    number: "02",
    label: "문제 · WHY",
    layout: "comparison",
    title: "PASS(통과)와 결함 탐지력은 같은 지표가 아닙니다.",
    supporting:
      "테스트가 실행한 코드와 테스트가 구분할 수 있는 동작 사이에는 차이가 있을 수 있습니다.",
    speakerPrompt:
      "경계값을 실행했더라도 assertion이 약하면 잘못된 구현이 그대로 통과합니다. Mutation Testing은 이 검증 공백을 드러냅니다.",
    comparison: [
      {
        label: "Baseline",
        korean: "기준 실행",
        value: "ALL TESTS PASS",
        valueKorean: "모든 테스트 통과",
        detail: "현재 구현이 기대값을 만족",
        tone: "success",
      },
      {
        label: "Hidden gap",
        korean: "숨은 검증 공백",
        value: "BOUNDARY UNCHECKED",
        valueKorean: "경계값 미검증",
        detail: "잘못된 구현도 같은 테스트를 통과",
        tone: "danger",
      },
    ],
  },
  {
    id: "video",
    number: "03",
    label: "영상 · WATCH",
    layout: "video",
    title: "ArjanCodes가 설명하는 Mutation Testing",
    supporting:
      "Arjan Egges가 Python Mutmut 예제로 설명하는 08:53–12:03 핵심 구간을 한글 자동 번역 자막과 함께 봅니다.",
    speakerPrompt:
      "전체 영상 중 Mutation Testing 코드 예제 구간만 약 3분 재생합니다. 한글 자막이 바로 나오지 않으면 CC를 켜고 설정에서 자막, 자동 번역, 한국어를 선택한 뒤 실제 도구 화면으로 이어가겠습니다.",
    video: {
      title: "Software Testing Theory · Mutation Testing · ArjanCodes",
      source: "Arjan Egges · ArjanCodes",
      duration: "핵심 구간 3분 10초",
      caption: "한글 자동 번역",
      embedUrl: "https://www.youtube-nocookie.com/embed/K47pr6lPxsA?start=533&end=723&rel=0&hl=ko&cc_load_policy=1&cc_lang_pref=ko",
      watchUrl: "https://www.youtube.com/watch?v=K47pr6lPxsA&t=533s",
      sourceUrl: "https://www.youtube.com/@ArjanCodes",
    },
  },
  {
    id: "method",
    number: "04",
    label: "방법 · HOW",
    layout: "process",
    title: "운영 코드를 작게 바꾸고 같은 테스트를 다시 실행합니다.",
    supporting:
      "작게 바꾼 코드 하나를 mutant(변이 코드)라고 합니다. 테스트가 실패하면 Killed(탐지), 계속 통과하면 Survived(미탐지)입니다.",
    speakerPrompt:
      "StrykerJS와 Mutmut가 운영 코드를 자동으로 변이하고 Vitest와 pytest를 다시 실행합니다. 사람이 결함 코드를 일일이 만들지 않습니다.",
    process: [
      { label: "01", title: "Source", korean: "원본 코드", detail: "정상 운영 코드" },
      { label: "02", title: "Mutate", korean: "결함 삽입", detail: "작은 동작 변경" },
      { label: "03", title: "Run tests", korean: "테스트 재실행", detail: "동일 테스트 사용" },
      { label: "04", title: "Verdict", korean: "결과 판정", detail: "Killed / Survived" },
    ],
  },
  {
    id: "demo",
    number: "05",
    label: "시연 · DEMO",
    layout: "demo",
    title: "설명과 실제 실행 결과를 분리해서 보여드립니다.",
    supporting:
      "개념은 도구 화면에서, 입력의 판별력은 실습 화면에서, 실행 결과는 생성된 JSON 리포트에서 확인합니다.",
    speakerPrompt:
      "먼저 Mutation 도구 화면에서 코드가 어떻게 바뀌고 판정되는지 설명한 뒤, 실제 테스트 화면에서 Weak·Killing 입력과 도구 리포트를 확인하겠습니다.",
    demoSteps: [
      { label: "Mutation tools", korean: "변이 도구", detail: "변이 코드와 실행 흐름" },
      { label: "Scenario practice", korean: "시나리오 실습", detail: "원본 ↔ 대표 변이 입력 비교" },
      { label: "Actual reports", korean: "실제 리포트", detail: "StrykerJS · Mutmut 결과" },
    ],
    command: "./scripts/start.sh --require-reports",
  },
];

export const MUTATION_EXAMPLE = {
  title: "입찰 마감 경계",
  normal: "daysRemaining >= 0",
  mutant: "daysRemaining > 0",
  cases: [
    {
      input: "daysRemaining = 1",
      normal: "true",
      mutant: "true",
      verdict: "이 입력만으로는 구분 불가",
      tone: "neutral",
    },
    {
      input: "daysRemaining = 0",
      normal: "true",
      mutant: "false",
      verdict: "테스트가 mutant를 Killed",
      tone: "success",
    },
  ],
};

export const MUTATION_PIPELINE = [
  { number: "01", title: "Production code", korean: "운영 코드", detail: "변이 대상 코드" },
  { number: "02", title: "Mutator", korean: "변이 생성기", detail: "작은 동작 변경" },
  { number: "03", title: "Test runner", korean: "테스트 실행기", detail: "기존 테스트 실행" },
  { number: "04", title: "Report", korean: "결과 리포트", detail: "탐지 여부 기록" },
];

export const MUTATION_TOOLS = [
  {
    id: "stryker",
    name: "StrykerJS",
    badge: "JavaScript / TypeScript",
    runner: "Vitest runner plugin · Vitest 실행 연결 모듈",
    summary:
      "여러 mutant를 계측한 뒤 하나씩 활성화하고, 관련 테스트만 실행해 JavaScript 테스트의 결함 탐지력을 측정합니다.",
    command: "cd frontend && npm run mutation",
    target: "frontend/src/domain/admarketPolicy.js",
    report: "HTML + JSON",
    stages: [
      {
        name: "Instrument",
        korean: "변이 계측",
        detail: "여러 변이를 코드에 미리 심고 실행할 때 하나씩 켭니다.",
      },
      {
        name: "Dry run",
        korean: "기준 실행",
        detail: "원본 코드에서 Vitest가 통과하고 각 테스트가 실행한 코드 위치를 확인합니다.",
      },
      {
        name: "Mutant run",
        korean: "변이별 실행",
        detail: "변이를 하나씩 켜고 해당 코드를 실행하는 테스트만 병렬로 돌립니다.",
      },
      {
        name: "Report",
        korean: "결과 저장",
        detail: "Killed, Survived, NoCoverage, Timeout 결과를 HTML과 JSON으로 남깁니다.",
      },
    ],
    facts: [
      "현재 데모 · related와 perTest로 관련 테스트 선택",
      "현재 데모 · Stryker worker 2개로 병렬 실행",
      "지원 기능 · incremental 결과 재사용은 현재 미사용",
    ],
    links: [
      {
        badge: "공식 · 내부 동작",
        label: "왜 Dry run을 먼저 실행하나요?",
        description: "원본 테스트 통과와 테스트별 실행 위치를 먼저 확인한 뒤 변이 실행 계획을 만듭니다.",
        appliesTo: "이 데모: Instrument · Dry run · Mutant run",
        url: "https://stryker-mutator.io/docs/stryker-js/guides/create-a-plugin/#high-level-stryker-workings",
      },
      {
        badge: "공식 · Vitest runner",
        label: "실행할 테스트를 어떻게 줄이나요?",
        description: "related는 관련 테스트 파일을, perTest는 변이를 실행한 개별 테스트를 선택합니다.",
        appliesTo: "이 데모: related=true · perTest 자동 · concurrency=2",
        url: "https://stryker-mutator.io/docs/stryker-js/vitest-runner/",
      },
    ],
  },
  {
    id: "mutmut",
    name: "Mutmut",
    badge: "Python · Mutmut 3.6.0",
    runner: "pytest · fork(별도 프로세스) · WSL",
    summary:
      "Python 함수에 작은 변이를 만들고 관련 pytest를 실행하며, 결과를 캐시해 Survived mutant를 반복적으로 개선할 수 있게 합니다.",
    command: "./scripts/run-mutmut-wsl.sh",
    target: "backend/app/core/admarket_policy.py",
    report: "results 텍스트 + CI 통계 JSON",
    stages: [
      {
        name: "Select",
        korean: "대상 선택",
        detail: "source_paths와 only_mutate 설정으로 Python 변이 범위를 제한합니다.",
      },
      {
        name: "Baseline",
        korean: "기준 테스트",
        detail: "원본 코드에서 pytest가 먼저 정상 통과하는지 확인합니다.",
      },
      {
        name: "Mutant run",
        korean: "변이별 실행",
        detail: "변이마다 관련 pytest를 별도 프로세스에서 실행합니다.",
      },
      {
        name: "Review",
        korean: "결과 분석",
        detail: "browse와 results로 확인하고 export-cicd-stats로 CI용 JSON을 만듭니다.",
      },
    ],
    facts: [
      "현재 데모 · backend/mutants에 이전 결과 저장",
      "현재 데모 · 함수와 관련된 pytest만 실행",
      "수동 검토 · mutmut browse로 터미널 화면 열기",
    ],
    links: [
      {
        badge: "공식 · v3.6.0",
        label: "어디를 변이하고 왜 WSL이 필요한가요?",
        description: "변이 범위 설정, fork 요구사항과 run·browse·results 작업 흐름을 설명합니다.",
        appliesTo: "이 데모: Python 정책 1개 · unit test 1개 · WSL Ubuntu",
        url: "https://github.com/boxed/mutmut/blob/3.6.0/README.rst",
      },
      {
        badge: "공식 · v3.6.0 내부 구조",
        label: "관련 pytest와 이전 결과를 어떻게 쓰나요?",
        description: "함수별 관련 테스트와 시간을 기록하고, 변이마다 필요한 테스트만 실행합니다.",
        appliesTo: "이 데모: backend/mutants 결과 유지",
        url: "https://github.com/boxed/mutmut/blob/3.6.0/ARCHITECTURE.rst#phases-of-mutmut-run",
      },
    ],
  },
];

export const MUTATION_TERMS = [
  {
    name: "Killed",
    korean: "탐지됨",
    group: "Detected",
    groupKorean: "테스트가 잡음",
    tone: "success",
    meaning: "mutant 활성화 시 하나 이상의 테스트가 실패",
  },
  {
    name: "Timeout",
    korean: "시간 초과",
    group: "Detected",
    groupKorean: "테스트가 잡음",
    tone: "success",
    meaning: "mutant 때문에 테스트가 제한 시간을 초과",
  },
  {
    name: "Survived",
    korean: "미탐지",
    group: "Undetected",
    groupKorean: "테스트가 놓침",
    tone: "danger",
    meaning: "mutant 활성화 후에도 모든 테스트가 통과",
  },
  {
    name: "NoCoverage",
    korean: "실행 안 됨",
    group: "Undetected",
    groupKorean: "테스트가 놓침",
    tone: "warning",
    meaning: "Stryker의 NoCoverage이며, Mutmut에서는 같은 상황을 no tests로 표시",
  },
];

export const CI_FLOW = [
  { number: "01", title: "Baseline", korean: "기준 테스트", detail: "pytest / Vitest" },
  { number: "02", title: "Mutation run", korean: "변이 실행", detail: "StrykerJS / Mutmut" },
  { number: "03", title: "Artifact", korean: "결과 파일", detail: "HTML / JSON / CI 통계" },
  { number: "04", title: "Review", korean: "원인 분석", detail: "Survived 원인과 테스트 보강" },
];

export const MUTATION_REFERENCE = {
  label: "Official definition · 공식 정의",
  title: "Mutation Testing은 왜 필요한가",
  url: "https://stryker-mutator.io/docs/",
  description:
    "코드 커버리지는 실행 여부를 보여주지만, Mutation Testing은 잘못된 코드에서 테스트가 실제로 실패하는지 확인합니다.",
  useFor: "링크에서는 >=를 >로 바꾼 예제와 Killed·Survived 판정을 확인할 수 있습니다.",
};

export const RESULT_REFERENCE = {
  label: "Official metrics · 공식 상태와 점수",
  title: "Stryker 점수에는 어떤 결과가 들어가나요?",
  url: "https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/",
  description:
    "Stryker는 Killed와 Timeout을 탐지된 변이로 계산하고, Survived와 NoCoverage를 탐지하지 못한 변이로 계산합니다.",
  useFor:
    "Mutmut 3.6.0은 killed, survived, no_tests 등 별도 CI 통계를 내므로 두 도구의 점수를 합치지 않습니다.",
};

export const CI_REFERENCE = {
  title: "Mutmut + GitHub Actions 적용 사례",
  url: "https://blog.stackademic.com/automating-mutation-testing-with-mutmut-and-github-actions-9767b4fc75b5",
  published: "외부 사례 · 2023 · 구버전 Mutmut CLI",
  takeaway:
    "GitHub Actions에서 Mutation을 실행하고, 이전 결과 저장(cache)과 실행 결과 파일(artifact)을 사용하는 사례입니다.",
  highlights: [
    "코드가 올라오면 CI에서 Mutation Testing 자동 실행",
    "이전 실행 결과를 재사용해 반복 시간을 단축",
    "생성 결과를 artifact로 보관해 팀이 함께 검토",
  ],
  versionNote:
    "글의 --CI, mutmut html, .mutmut-cache는 이전 Mutmut 계열 예시입니다. 이 프로젝트의 Mutmut 3.6.0은 mutants/ 캐시와 results, export-cicd-stats를 사용합니다.",
};

export const DEMO_COMMANDS = [
  { label: "Baseline · 기준 테스트", command: "./scripts/test.sh" },
  { label: "Mutation reports · 변이 리포트 생성", command: "./scripts/generate-reports.sh" },
  { label: "Presentation UI · 발표 화면 실행", command: "./scripts/start.sh --require-reports" },
];
