# 기본 실습을 애드마켓 개발 형식으로 옮기는 예제

- Status: Example
- Authority: 교육용 회사 적용 형식
- Verified: 2026-07-14

이 디렉터리는 root의 배송 실습과 분리된 회사 적용 예제다. 실제 `admarket_next_FE` 또는 `admarket_fastapi_BE` 파일을 복사하거나 수정하지 않는다. 도메인 규칙도 Mutation Testing 설명을 위해 만든 합성 예시이므로 실제 요구사항으로 간주하지 않는다.

두 예제를 한 번에 검증하려면 저장소 root에서 실행한다.

```powershell
.\examples\admarket\run-example.ps1

# WSL의 Mutmut backend 비교까지 포함
.\examples\admarket\run-example.ps1 -IncludeMutmut
```

## 기본 실습과의 관계

| 기본 배송 실습에서 배운 설계 | 애드마켓 형식의 합성 규칙 | 잡으려는 대표 변이 |
|---|---|---|
| 정확한 경계값 | 공고 마감 당일에도 참여 가능 | `>= 0` → `> 0` |
| OR 결정표 | master 또는 admin이면 회사 관리 가능 | `or` → `and` |
| AND 상태표 | 광고주와 파트너 모두 동의해야 계약 확정 | `and` → `or` |
| 입력 계약 | 예산은 0보다 큰 유한수 | validation `or` → `and` |

root의 1~5단계는 위 테스트 설계를 눈으로 이해하는 발표용 실습이다. 이 디렉터리는 같은 설계를 회사의 FE/BE 디렉터리와 테스트 러너 형식으로 작성한 **별도의 완성형 예제**다.

## 프론트엔드 예제

구조는 service 앱의 co-located Vitest 형태를 닮게 만들었다.

```text
frontend/
├─ apps/service/src/shared/mutation-demo/
│  ├─ admarket-policy.ts
│  └─ admarket-policy.test.ts
├─ stryker.config.mjs
├─ vitest.config.ts
└─ package.json
```

```powershell
cd examples\admarket\frontend
npm install
npm test
npm run mutation
```

실제 프론트 저장소에 적용할 때는 합성 파일을 복사하는 것이 아니라, 이번에 변경한 production TS 파일을 `mutate`에 지정하고 기존 co-located Vitest를 그대로 사용한다. 역할별 Playwright는 사용자 흐름 검증 역할을 유지하며 mutant마다 전체 실행하지 않는다.

## 백엔드 예제

구조는 FastAPI 저장소의 `app`과 `tests/unittests` 구분을 닮게 만들었다.

```text
backend/
├─ app/core/mutation_demo/admarket_policy.py
├─ tests/
│  ├─ conftest.py
│  └─ unittests/core/mutation_demo/admarket_policy_test.py
├─ cosmic-ray.toml
└─ pyproject.toml
```

저장소 root에서 실행한다.

```powershell
uv run pytest examples/admarket/backend/tests/unittests/core/mutation_demo/admarket_policy_test.py -q
uv run cosmic-ray baseline examples/admarket/backend/cosmic-ray.toml
uv run cosmic-ray init --force examples/admarket/backend/cosmic-ray.toml examples/admarket/backend/reports/session.sqlite
uv run cosmic-ray exec examples/admarket/backend/cosmic-ray.toml examples/admarket/backend/reports/session.sqlite
uv run cr-report examples/admarket/backend/reports/session.sqlite
```

Mutmut 3.6.0은 native Windows에서 실행되지 않으므로 WSL이 준비된 PowerShell에서 별도로 실행한다. 기본 배송 실습과 회사 형식 예제는 각자의 `[tool.mutmut]` 설정과 `mutants/` cache를 사용한다.

```powershell
.\run-mutmut-wsl.ps1 -Target AdMarket
```

회사 형식 테스트는 실제 백엔드 저장소처럼 `from app...`으로 import한다. 이 합성 예제는 표준 라이브러리와 pytest만 필요하지만, 실제 FastAPI 저장소에 적용할 때는 먼저 그 저장소의 정상적인 의존성 설치와 pytest baseline을 통과시켜야 한다.

실제 백엔드 저장소에서는 이번에 변경한 policy/service 파일과 대응하는 빠른 unit test 경로로 Mutmut의 `source_paths`·테스트 선택 범위 또는 Cosmic Ray의 `module-path`·`test-command`를 바꾼다. repository integration, controller e2e, DB·Redis·gateway 테스트는 기존 역할을 유지한다.

## 개발자가 PR에 남기는 형식

```text
Business rule
- 마감 당일(days_remaining == 0)에도 공고 참여 가능

Normal baseline
- FE: 관련 Vitest 통과
- BE: 관련 pytest unit test 통과

Mutation scope
- FE: 변경 TS 정책 + co-located Vitest / StrykerJS
- BE: 변경 Python 정책 + focused pytest / Mutmut(Linux·WSL) 또는 Cosmic Ray(native Windows·session)

Mutation result
- Killed / Survived / NoCoverage와 실행 범위
- 제외하거나 수용한 mutant 및 이유
```

FE와 BE의 mutation score를 평균내거나 경쟁시키지 않는다. 두 개발자가 각자의 테스트를 유지하면서 같은 비즈니스 문장을 구분했는지 확인한다.

Mutmut와 Cosmic Ray가 같은 Python 파일을 실행하더라도 raw total은 비교하지 않는다. 두 도구의 operator와 대상 탐색 범위가 다르기 때문이다.

## 예제가 실제로 보여 준 테스트 보강

첫 Cosmic Ray 실행에서는 예산 기준의 `budget <= 0`을 `budget <= 1`로 바꾼 `NumberReplacer` 하나가 생존했다. 당시 정상 예산 테스트가 `100,000`만 있어서 0과 1 사이의 작은 정상값을 구분하지 못했기 때문이다. `0.01`도 정상이라는 입력 계약을 FE Vitest와 BE pytest에 함께 추가했다.

이 기록은 “처음부터 100%였다”는 결과보다 중요하다. 기본 실습에서 배운 경계값 설계를 회사 형식으로 옮기고, 실제 survivor가 알려 준 누락을 테스트 계약에 반영한 사례다.

최종 통합 실행 결과:

| 영역 | 일반 테스트 | 전체 mutation |
|---|---:|---:|
| FE | Vitest 18 passed | StrykerJS 21/21 Killed |
| BE · WSL/Linux | pytest 18 passed | Mutmut 9/9 Killed |
| BE · native Windows/session | pytest 18 passed | Cosmic Ray 18/18 Killed |

Mutmut 9와 Cosmic Ray 18은 해당 도구의 실행 계약을 확인한 별도 결과이며, 성능 우열이나 공통 mutation score가 아니다.
