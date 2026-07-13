# 애드마켓 FE/BE 개발자의 현재 Mutation Testing 사용 흐름

- Status: Active
- Authority: 회사 맞춤 발표와 실습의 개발자 사용 시나리오
- Verified: 2026-07-14

## 전제

여기서 `1~5단계`는 조직 도입 단계가 아니다. 대표값만 있는 테스트에서 경계값·결정표·상태표·입력 계약을 더해 가는 **한 번의 교육용 실습 순서**다.

root의 1~5단계는 회사 코드와 무관한 배송 기본 실습으로 유지한다. 회사 디렉터리 형식을 보여 주는 코드는 `examples/admarket/`에 별도로 두며, 실제 `admarket_next_FE`와 `admarket_fastapi_BE` 저장소는 수정하지 않았다. 별도 예제의 정책도 실제 production 요구사항이 아니라 테스트 설계를 옮기는 방법을 보여 주는 합성 예시다.

현재 회사 저장소에 StrykerJS, Mutmut, Cosmic Ray가 이미 운영 중이라고 주장하지 않는다. 아래의 “지금 사용하는 방식”은 현재의 Vitest/Playwright 및 pytest unit/integration/e2e 구조를 유지한 채, 기능을 변경한 개발자가 이 예제의 설정 형식을 받아 실행하는 구체적인 작업 순서를 뜻한다.

회사에서는 프론트엔드와 백엔드 개발자가 같은 도구를 쓰거나 같은 테스트 파일을 공동 관리하지 않는다. 각자가 기존 언어와 테스트 러너를 유지하고, Mutation Testing 결과의 의미만 공통으로 사용한다.

| 구분 | 프론트엔드 개발자 | 백엔드 개발자 |
|---|---|---|
| 기존 빠른 테스트 | Vitest | pytest unit test |
| 사용자/시스템 흐름 | Playwright 역할별 E2E | pytest integration/e2e |
| Mutation 도구 | StrykerJS | Mutmut · Linux/WSL 반복 또는 Cosmic Ray · native Windows/session |
| 우선 대상 | 계산·조건·mapper 같은 TS/JS 순수 규칙 | service/policy 같은 Python 순수 규칙 |
| 개발자가 보는 결과 | Killed / Survived / NoCoverage / Ignored | Mutmut의 Killed / Survived / NoTests 등 또는 Cosmic Ray의 Killed / Survived / Incompetent / Timeout |
| PR에서 공유할 것 | 변경 규칙, 실행 범위, survivor 판단 | 변경 규칙, 실행 범위, survivor 판단 |

Mutation Testing은 Vitest, pytest, Playwright, integration/e2e 테스트를 대체하지 않는다. 기존 테스트를 다시 실행하면서 “이 테스트가 작은 잘못까지 구분하는가”를 묻는 추가 검증이다.

## 프론트엔드 개발자가 지금 사용하는 방식

현재 `admarket_next_FE`는 pnpm/Turbo 기반이며 service 앱은 Vitest, 역할별 사용자 흐름은 Playwright로 관리한다. 기능을 변경한 개발자는 다음 한 흐름 안에서 StrykerJS를 사용한다.

```text
TS/JS 비즈니스 규칙 변경
  → 관련 Vitest 작성·수정
  → 기존 Vitest baseline 통과
  → 변경한 production 파일만 Stryker mutate 대상으로 실행
  → Survived / NoCoverage를 테스트 누락, 요구사항 누락, 등가 변이로 분류
  → 필요한 테스트를 보강하고 같은 범위 재실행
  → PR에 실행 범위와 남은 판단을 기록
```

현재 변경 작업에서 mutation 대상으로 적합한 예시는 외부 API나 브라우저가 필요 없는 순수 함수다.

- `apps/service/src/shared/utils/company-type.ts`
- `apps/service/src/shared/utils/url.ts`
- `apps/service/src/shared/utils/number.ts`
- `apps/service/src/shared/utils/api/helpers.ts`
- `apps/service/src/shared/api/bidding-labels.ts`

정상 테스트가 먼저 통과해야 mutation 결과에 의미가 있다.

```powershell
cd C:\Users\gram\tvcf\admarket_next_FE
pnpm --filter @admarket/service test:run
```

위 Vitest 명령은 현재 저장소에서 실행할 수 있다. 반면 현재 회사 저장소에는 Stryker 의존성과 `stryker.config.mjs`가 없으므로 `pnpm exec stryker ...`를 바로 실행할 수 있다고 설명하지 않는다. 개발자는 별도 예제의 다음 항목을 자신의 변경에 맞게 받아 쓴다.

1. `@stryker-mutator/core`, `@stryker-mutator/vitest-runner` 의존성
2. 기존 service Vitest config를 가리키는 `vitest.configFile`
3. 이번에 변경한 production 파일만 담은 `mutate`
4. `related: true`, per-test coverage, JSON/HTML report 설정

설정 자체의 실행 가능성은 실제 저장소가 아니라 이 프로젝트의 독립 예제로 확인한다.

회사 형식의 별도 합성 예제에서는 같은 흐름을 다음 명령으로 재현한다.

```powershell
cd C:\Users\gram\tvcf\AI_Mutation_Demo\examples\admarket\frontend
npm test
npm run mutation
```

Stryker의 Vitest runner는 관련 테스트만 고르는 `related`와 per-test coverage를 사용할 수 있다. 따라서 매 mutant마다 역할별 Playwright 전체 시나리오를 실행하는 구성이 아니라, 변경된 규칙을 빠르게 검증하는 Vitest 계층에 붙이는 방식으로 설명한다. 브라우저에서만 드러나는 로그인·공고 등록·참여·계약 흐름은 기존 Playwright가 계속 담당한다.

### 현재 baseline에 대한 발표자 메모

2026-07-14 로컬 확인에서는 service Vitest 138개 중 131개가 통과했고, `entities/message/mappers.test.ts`의 7개가 구현과 테스트의 ID·sponsor 계약 차이로 실패했다. 이는 Stryker가 발견한 문제가 아니다. 발표 당일 다시 실행해 수치를 확인하고, 일반 테스트가 실패한 상태에서는 mutation score를 해석하지 않는다는 원칙을 설명한다.

## 백엔드 개발자가 지금 사용하는 방식

현재 `admarket_fastapi_BE`는 pytest 테스트를 `tests/unittests`, `tests/integration`, `tests/e2e`로 나눈다. service/policy 변경은 mock 기반 unit test로 빠르게 확인하고, repository와 controller 경계는 각각 integration/e2e가 담당한다.

백엔드 개발자는 변경한 Python 정책과 그 unit test를 좁게 묶고, 현재 실행 환경과 필요한 결과 형태에 따라 Mutmut 또는 Cosmic Ray를 사용한다. 이것은 도입 순서가 아니라 같은 pytest suite에 대한 현재형 선택이다.

```text
Python policy/service 규칙 변경
  → 관련 pytest unit test 작성·수정
  → 선택한 pytest baseline 통과
  → Linux/WSL의 짧은 반복이면 Mutmut의 대상·pytest 선택 범위 지정
    또는 native Windows/session 기록이면 Cosmic Ray에 모듈·pytest 명령 지정
  → Mutmut run / browse 또는 Cosmic Ray baseline / init / exec / report
  → Survived를 경계값·조건 조합·오류 계약 누락인지 검토
  → 필요한 pytest를 보강하고 같은 범위를 재실행
  → PR에 실행 범위와 남은 판단을 기록
```

현재 역할 정책을 변경하는 작업이라면 mutation 대상으로 적합한 예시는 다음 파일 쌍이다.

- production: `app/core/actor/policy.py`
- test: `tests/unittests/core/actor_policy_test.py`
- baseline: `uv run pytest tests/unittests/core/actor_policy_test.py -q -x`

Mutmut 3.6.0은 pytest를 직접 사용하고 `pyproject.toml`의 `[tool.mutmut]`에서 production 경로와 테스트 선택 범위를 지정한다. native Windows에서는 실행되지 않으므로 WSL/Linux shell에서 실행한다.

```toml
[tool.mutmut]
source_paths = ["app/"]
only_mutate = ["app/core/actor/policy.py"]
pytest_add_cli_args_test_selection = [
  "tests/unittests/core/actor_policy_test.py",
]
```

```bash
mutmut run
mutmut results
mutmut browse
mutmut export-cicd-stats
```

위 설정을 실제 회사 저장소에 만들었다고 가정하지 않는다. 별도 회사 형식 예제의 `examples/admarket/backend/pyproject.toml`이 독립 실행 가능한 기준이다. 현재 Mutmut 3.6.0에는 오래된 글의 `mutmut.cfg`와 `mutmut html` 흐름이 없고, `browse`와 CI JSON을 사용한다.

Cosmic Ray 설정의 핵심은 테스트 프레임워크 이름이 아니라 `test-command`다.

```toml
[cosmic-ray]
module-path = "app/core/actor/policy.py"
timeout = 60.0
test-command = "uv run pytest tests/unittests/core/actor_policy_test.py -q -x"

[cosmic-ray.distributor]
name = "local"
```

```powershell
uv run pytest tests/unittests/core/actor_policy_test.py -q -x
```

위 pytest 명령은 현재 저장소에서 실행할 수 있다. 반면 Mutmut 설정과 `mutation_actor_policy.toml`은 현재 회사 저장소에 존재하지 않는다. Cosmic Ray를 사용하는 변경 작업에서는 별도 예제의 `cosmic-ray.toml` 형식을 받아 다음 두 값을 실제 변경 범위로 바꾼다.

- `module-path = "app/core/actor/policy.py"`
- `test-command = "uv run pytest tests/unittests/core/actor_policy_test.py -q -x"`

그 설정 파일을 작업 브랜치에 만든 경우에만 `baseline → init → exec → cr-report` 명령을 실행한다. 독립 예제에서는 이 전체 흐름이 이미 실행 가능하게 제공된다.

회사 형식의 별도 합성 예제도 같은 `pytest → Cosmic Ray` 순서로 실행한다.

```powershell
cd C:\Users\gram\tvcf\AI_Mutation_Demo
.\examples\admarket\run-example.ps1
```

같은 회사 형식 backend를 Mutmut 3.6.0으로 독립 실행하려면 WSL이 준비된 PowerShell에서 다음을 실행한다.

```powershell
.\run-mutmut-wsl.ps1 -Target AdMarket

# FE Stryker + BE Cosmic Ray + 선택적인 BE Mutmut를 한 번에 확인
.\examples\admarket\run-example.ps1 -IncludeMutmut
```

DB, Redis, 외부 gateway까지 연결된 integration/e2e 전체를 mutant마다 반복하지 않는다. 그런 계층은 실제 연결과 계약을 검증하는 기존 역할을 유지하고, 두 Python mutation 도구는 먼저 빠르고 결정적인 unit policy에 적용한다.

### 별도 예제에서 확인한 결과

- FE: Vitest 18 passed, StrykerJS 21/21 Killed
- BE: pytest 18 passed, Mutmut 9/9 Killed, Cosmic Ray 18/18 Killed
- BE 첫 실행: `budget <= 0` → `budget <= 1` 변이 1개 Survived
- 보강: 100,000원 같은 대표 정상값에 더해 `0.01`도 정상이라는 경계 계약을 FE/BE 테스트에 추가
- 재실행: 두 예제 모두 Survived 0

Mutmut 9와 Cosmic Ray 18은 operator와 대상 범위가 달라 성능 점수로 비교하지 않는다. 이 수치는 각각의 별도 실행 경로가 실제로 동작하고 해당 범위에서 survivor가 없다는 검증 결과다.

## FE와 BE가 PR에서 만나는 지점

FE와 BE가 서로의 테스트 파일을 관리할 필요는 없다. 함께 확인할 것은 아래 네 문장이다.

1. 이번 PR이 지켜야 하는 비즈니스 규칙은 무엇인가?
2. 어떤 production 파일과 일반 테스트를 mutation 실행 범위로 잡았는가?
3. `Survived` 또는 `NoCoverage`가 남았다면 테스트 누락인가, 요구사항 질문인가, 등가 변이인가?
4. 남은 결과를 수용한다면 그 이유를 어디에 기록했는가?

예를 들어 공고 마감일의 API 계약이 “마감 당일도 참여 가능”이라면 FE와 BE는 각각 자기 테스트로 `daysRemaining === 0`을 검증한다. StrykerJS와 선택한 Python mutation 도구는 서로 다른 실행 결과를 만들지만, `>= 0`이 `> 0`으로 바뀌었을 때 둘 다 잡아야 한다는 리뷰 질문은 같다.

Mutation Testing이 API 계약 동기화를 대신하지는 않는다. FE와 BE 결과가 다르면 점수를 평균내지 않고, 공통 요구사항과 API 계약부터 확인한다.

## PR 기록 예시

```text
Mutation scope
- FE: src/shared/.../bidding-policy.ts + related Vitest
- BE: app/.../bidding_policy.py + focused pytest unit tests

Business rule
- 마감 당일(daysRemaining == 0)에도 참여 가능

Result
- FE StrykerJS: 실행한 범위의 killed/survived/noCoverage
- BE Mutmut 또는 Cosmic Ray: 선택한 도구와 실행 범위의 killed/survived/noTests 등
- 제외/수용한 mutant: 없음
```

핵심은 세 도구나 두 Python 도구의 점수를 서로 경쟁시키는 것이 아니다. FE와 BE가 각자의 테스트 소유권을 유지하면서 동일한 비즈니스 위험을 실제로 구분했는지 증거를 남기는 것이다. Python 도구의 판단 근거와 검증 수치는 [Python Mutation 도구 선택 기록](testing/python-mutator-decision.md)에 정리했다.
