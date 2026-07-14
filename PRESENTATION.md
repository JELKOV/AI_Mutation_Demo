# AdMarket Mutation Testing 20분 발표 가이드

## 발표 한 문장 목표

> AI가 만든 테스트도 단순 통과 여부가 아니라, 우리가 걱정하는 작은 비즈니스 오류를 실제로 구분하는지 검증해야 합니다.

## 20분 시간표

| 시간 | 슬라이드 | 핵심 |
|---:|---|---|
| 00:00-02:00 | 1. 테스트 통과만으로 충분한가 | 문제와 결론을 먼저 제시 |
| 02:00-04:00 | 2. Mutation Testing이 묻는 것 | Killed와 Survived 이해 |
| 04:00-06:00 | 3. AdMarket 실행 구조 | React·FastAPI·리포트 데이터 흐름 |
| 06:00-12:00 | 4. 네 정책 라이브 데모 | 경계·OR·AND·입력 계약 확인 |
| 12:00-15:00 | 5. 실제 테스트와 Mutation 결과 | FE 26, BE 38, 21/21, 9/9 |
| 15:00-18:00 | 6. 결과를 올바르게 읽는 법 | 점수보다 범위와 미탐지 결과 |
| 18:00-20:00 | 7. 개발 흐름과 결론 | 사람 정의 → AI 초안 → 검증 → PR |

---

## 슬라이드 1. 테스트 통과만으로 충분한가

### 화면

```text
테스트 통과 != 결함 판별력

정상 코드를 통과시키는가?
작게 잘못된 코드도 거부하는가?
```

### 시작할 때 보여 줄 근거

| 근거 | 발표에서 연결할 의미 |
|---|---|
| [Stryker 공식 Mutation Testing 설명](https://stryker-mutator.io/docs/) | 커버리지는 코드가 실행됐는지를 보여 주지만, assertion이 동작 변화를 탐지하는지까지 보장하지는 않습니다. |
| [SWE-Mutation · Findings of ACL 2026](https://aclanthology.org/2026.findings-acl.1976/) | 800개 원본에서 만든 2,636개 변이로 평가했을 때, LLM 생성 테스트는 실행 가능하더라도 현실적인 결함을 구분하는 힘이 부족할 수 있었습니다. |
| [Meta의 Mutation-guided LLM 테스트 생성 연구](https://arxiv.org/abs/2501.12862) | 관심 있는 미탐지 fault를 만들고, 이를 탐지하는 테스트를 생성한 뒤 사람이 검토하는 산업 적용 사례입니다. |

### 60초 오프닝 원고

> 테스트가 모두 통과했다는 것은 현재 코드가 현재 assertion을 만족했다는 뜻입니다. 하지만 그 테스트가 작은 비즈니스 오류까지 구분한다는 뜻은 아닙니다. Stryker 공식 문서도 커버리지와 테스트의 효과를 구분합니다. 최근 SWE-Mutation 연구 역시 LLM이 만든 테스트가 실행되는 것과 현실적인 결함을 판별하는 것은 별개의 문제라고 설명합니다. 그래서 오늘은 테스트 개수나 커버리지보다, AdMarket의 중요한 규칙을 조금 틀리게 바꿨을 때 기존 테스트가 실제로 거부하는지를 보여 드리겠습니다.

### 핵심 멘트

연구 결과는 이 프로젝트의 성능 수치가 아니라 문제를 설명하는 외부 근거입니다. 오늘 데모의 증거는 저장소에서 직접 실행한 일반 테스트와 Mutation 리포트이며, 결론은 테스트와 도구는 각 팀이 소유하되 중요한 위험과 판단 기준은 함께 관리하자는 것입니다.

---

## 슬라이드 2. Mutation Testing이 묻는 것

### 화면

```diff
- days_remaining >= 0
+ days_remaining > 0
```

### 핵심 멘트

[Stryker 공식 설명](https://stryker-mutator.io/docs/)처럼 Mutation Testing은 테스트가 아니라 production 코드를 작게 바꾼 뒤 같은 테스트를 다시 실행합니다. 테스트가 변경된 동작을 발견하면 `Killed`, 코드가 바뀌어도 테스트가 계속 통과하면 `Survived`입니다. 중요한 것은 점수 자체보다 어떤 잘못이 왜 살아남았는지 확인하는 것입니다.

---

## 슬라이드 3. AdMarket 실행 구조

### 화면

```text
React :4173
  ├─ FE 정책을 브라우저에서 즉시 계산
  ├─ POST /api/policies/*
  │    └─ Vite proxy → FastAPI :8000
  ├─ 정상 FE/BE 결과를 match·mismatch·unreachable로 표시
  ├─ 정상 구현과 대표 mutant의 같은·다른 결과를 별도 표시
  └─ /reports/*.json에서 실제 Mutation 결과 로드

Vitest → StrykerJS → stryker-admarket.json
pytest → Mutmut(WSL) → mutmut-admarket.json
```

### 핵심 멘트

사용자가 입력을 바꾸면 React가 정상 FE 정책을 즉시 계산하고 같은 입력을 FastAPI에 보냅니다. 화면은 정상 FE와 정상 BE의 응답이 일치하는지 보여 줍니다. 그 아래 대표 mutant 영역은 같은 결과 사례와 다른 결과 사례를 설명하는 교육용 시뮬레이션이고, 실제 Mutation 도구는 발표 전에 실행합니다. 따라서 API 계약, 대표 사례, 실제 도구 리포트는 서로 다른 증거입니다.

---

## 슬라이드 4. 네 정책 라이브 데모

### 조작 순서

브라우저 `http://127.0.0.1:4173`에서 아래 입력만 차례로 보여 줍니다.

1. **입찰 참여 · 같은 결과 사례**: 화면의 `마감 1일 전` 적용
   - 기대: 정상 `true`, 대표 mutant `true`
   - 설명: 이 입력만으로는 `>= 0`과 `> 0`을 구분하지 못합니다.
2. **입찰 참여 · 다른 결과 사례**: 화면의 `마감 당일` 적용
   - 기대: 마감 당일도 `eligible = true`
   - 설명: 정상 `true`, 대표 mutant `false`로 경계 오류를 구분합니다.
3. **회사 관리**: `is_master = true`, `is_admin = false`
   - 기대: 둘 중 하나의 역할만 있어도 `allowed = true`
   - 설명: 둘 다 참인 값만으로는 `OR → AND` 오류를 잡지 못합니다.
4. **계약 확정**: `requester_agreed = true`, `partner_agreed = false`
   - 기대: 한쪽만 동의하면 `finalizable = false`
   - 설명: 한 상태만 준비된 입력이 `AND → OR` 오류를 구분합니다.
5. **예산 검증**: `budget = 0.01`, 이어서 `budget = 0`
   - 기대: `0.01`은 정상, `0`은 `invalid = true`
   - 설명: 계약은 “0보다 큰 유한수”이며 정상 범위의 아래 경계를 고정합니다.

각 정책에서 정상 FE와 정상 BE가 `match`인지 확인하고, 대표 mutant 영역에서는 같은 결과와 다른 결과가 분리되는지만 봅니다. 여기서는 `Killed`라고 말하지 않고, 아래 actual 리포트에서만 실제 판정을 설명합니다.

### 핵심 멘트

네 사례는 테스트를 많이 추가하는 방법이 아니라 정상 구현과 잘못된 구현을 구분하는 최소 입력을 찾는 방법입니다. 경계값, OR 결정표, AND 상태표, 입력 계약은 다른 업무 규칙에도 그대로 적용할 수 있습니다. 화면의 FE/BE 일치는 API 계약의 실행 결과이고, 아래 도구 카드는 그 규칙을 테스트가 지키는지 확인한 별도 증거입니다.

---

## 슬라이드 5. 실제 테스트와 Mutation 결과

### 화면

| 계층 | 일반 테스트 | Mutation 결과 |
|---|---:|---:|
| FE · React/Vitest/StrykerJS | 26 passed | 21/21 Killed |
| BE · FastAPI/pytest/Mutmut | 38 passed | 9/9 Killed |

### 핵심 멘트

현재 저장소에서 FE Vitest 26개와 BE pytest 38개가 모두 통과합니다. FE 26개에는 정상 정책 18개와 대표 mutant의 같은·다른 결과를 검증하는 8개가 포함됩니다. 그 테스트를 다시 검증한 결과 StrykerJS는 선택한 21개를 모두 탐지했고, Mutmut는 선택한 9개를 모두 탐지했습니다. 21과 9는 언어·연산자·대상 범위가 다른 별도 분모이므로 도구나 팀의 우열로 비교하지 않습니다.

---

## 슬라이드 6. 결과를 올바르게 읽는 법

### 화면

```text
1. 어떤 production 파일을 바꿨는가?
2. 어떤 일반 테스트를 실행했는가?
3. Survived 또는 미실행 결과가 남았는가?
4. 남은 결과를 어떻게 분류했는가?
```

### 핵심 멘트

화면의 도구 카드가 `actual`일 때만 실제 품질 증거로 사용하고, `missing`이나 `error`면 점수를 해석하지 않습니다. `Survived`가 나오면 테스트 누락, 요구사항 질문, 등가 변이, 현재 범위 밖 중 하나로 사람이 분류합니다. Mutation score 100%는 선택한 변이를 모두 탐지했다는 뜻이지 제품의 모든 장애를 막는다는 뜻은 아닙니다.

---

## 슬라이드 7. 개발 흐름과 결론

### 화면

```text
위험 정의 → 일반 테스트 baseline → AI 테스트 초안
→ 변경 모듈 Mutation → 미탐지 결과 분류
→ 사람 리뷰 → PR 기록
```

### 핵심 멘트

사람이 먼저 비즈니스 규칙과 기대 결과를 정의하고, AI는 경계값과 조건 조합 테스트 후보를 넓히는 역할을 맡습니다. FE는 Vitest와 StrykerJS, BE는 pytest와 Mutmut로 자기 코드를 검증하고, PR에는 점수 하나가 아니라 실행 범위와 남은 판단을 기록합니다. 두 팀이 공유할 것은 같은 테스트 파일이 아니라 API 계약과 막아야 할 비즈니스 위험입니다.

## 마무리 한 문장

> 품질의 기준은 테스트를 몇 개 만들었는가가 아니라, 우리가 걱정하는 잘못을 그 테스트가 실제로 구분하는가입니다.

---

## 발표 전 Git Bash 명령

전날 또는 리허설 전에 실행합니다.

```bash
./scripts/setup.sh
./scripts/test.sh
./scripts/generate-reports.sh
```

발표 직전에 리포트를 검증하고 서버를 시작합니다.

```bash
(cd backend && uv run --locked python ../scripts/verify_reports.py)
./scripts/start.sh --require-reports
```

확인할 주소:

- 발표 UI: `http://127.0.0.1:4173`
- API 상태: `http://127.0.0.1:8000/health`

발표 중에는 의존성 설치나 Mutation 전체 실행을 다시 하지 않습니다.

각 스크립트의 내부 명령과 올바른·잘못된 실행 사례는 [Git Bash 스크립트 명령 가이드](./docs/testing/script-commands.md)를 참고합니다.

---

## 예상 질문

### 1. 코드 커버리지와 무엇이 다른가요?

커버리지는 코드가 실행됐는지 보여 줍니다. Mutation Testing은 실행된 코드의 동작이 바뀌었을 때 assertion이 그 차이를 발견하는지 확인합니다.

### 2. Mutation score 100%면 테스트가 완벽한가요?

아닙니다. 선택하고 실행한 변이를 모두 탐지했다는 뜻입니다. 선택하지 않은 장애, 요구사항 오류, DB·네트워크·브라우저 통합 문제는 별도 검증이 필요합니다.

### 3. FE 21개와 BE 9개 중 어느 쪽이 더 좋은가요?

직접 비교할 수 없습니다. 언어, mutation operator, production 범위가 달라 공통 분모가 아닙니다. 각 실행 안에서 미탐지 결과가 무엇인지 봐야 합니다.

### 4. Survived가 나오면 무조건 테스트를 추가하나요?

아닙니다. 의미 있는 요구사항 누락인지, 테스트 누락인지, 등가 변이인지, 현재 범위 밖인지 먼저 분류하고 판단 근거를 기록합니다.

### 5. AI는 어디에 사용하나요?

사람이 규칙을 정의한 뒤 AI가 경계값, OR/AND 조합, 비정상 입력 테스트 후보를 만듭니다. Mutation Testing으로 후보의 판별력을 확인하고 assertion과 미탐지 결과의 최종 판단은 사람이 합니다.

---

## 공식 사용 문서

발표 중 전부 열 필요는 없습니다. 질문이 나오면 해당 링크를 열고, 리포트 생성 명령과 설정의 근거를 설명합니다.

| 범위 | 공식 문서 | 이 프로젝트에서 확인할 내용 |
|---|---|---|
| 개념 | [Stryker · Mutation Testing](https://stryker-mutator.io/docs/) | `Killed`, `Survived`, mutation score의 의미와 커버리지와의 차이 |
| FE 일반 테스트 | [Vitest 3 · CLI](https://v3.vitest.dev/guide/cli) | 현재 설치 버전의 `vitest run`과 watch 모드 차이 |
| FE Mutation | [StrykerJS · Getting Started](https://stryker-mutator.io/docs/stryker-js/getting-started/) · [Configuration](https://stryker-mutator.io/docs/stryker-js/configuration/) | `npx stryker run`, 변이 대상, reporter와 품질 기준 설정 |
| FE-BE 연결 | [Vite · server.proxy](https://vite.dev/config/server-options.html#server-proxy) | React의 `/api` 요청을 FastAPI 개발 서버로 전달하는 설정 |
| BE API | [FastAPI · First Steps](https://fastapi.tiangolo.com/tutorial/first-steps/) | 경로 연산, 개발 서버와 자동 OpenAPI 문서의 기본 동작 |
| BE 일반 테스트 | [pytest · Get Started](https://docs.pytest.org/en/stable/getting-started.html) | Python `assert` 기반 테스트 수집과 실행 |
| BE Mutation | [Mutmut · Requirements](https://github.com/boxed/mutmut#requirements) · [Install and run](https://github.com/boxed/mutmut#install-and-run) · [Configuration](https://github.com/boxed/mutmut#configuration) | WSL 요구사항, `mutmut run`, `pyproject.toml` 실행 범위 설정 |
| Python 환경 | [uv 공식 문서](https://docs.astral.sh/uv/) · [Locking and syncing](https://docs.astral.sh/uv/concepts/projects/sync/) | 잠금 파일 기준 의존성 동기화와 프로젝트 명령 실행 |
| Windows 실행 | [Microsoft Learn · WSL 설치](https://learn.microsoft.com/en-us/windows/wsl/install) | Windows에서 Mutmut에 필요한 Linux 실행 환경 준비 |

## 도입 근거와 관련 연구

| 자료 | 이 발표에서의 용도 | 해석할 때 주의할 점 |
|---|---|---|
| [SWE-Mutation · Findings of ACL 2026](https://aclanthology.org/2026.findings-acl.1976/) | LLM 생성 테스트의 결함 판별력을 별도로 평가해야 하는 이유 | 논문의 수치를 이 프로젝트의 성능으로 일반화하지 않습니다. |
| [Meta · Mutation-guided LLM-based Test Generation](https://arxiv.org/abs/2501.12862) | Mutation으로 테스트 생성과 사람 검토를 연결한 산업 사례 | Meta 전체 제품의 일반적인 품질 성과를 뜻하지 않습니다. |
| [Microsoft · Precise Debugging Benchmark](https://www.microsoft.com/en-us/research/publication/precise-debugging-benchmark-is-your-model-debugging-or-regenerating/) | 테스트 통과와 정밀한 코드 수정이 다른 지표라는 보조 근거 | Mutation Testing 도구나 테스트 생성 자체를 평가한 연구는 아닙니다. |
