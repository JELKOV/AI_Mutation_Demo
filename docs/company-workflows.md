# AdMarket FE·BE Mutation Testing 작업 흐름

- Status: Active
- Authority: 개발자 작업 및 PR 리뷰 계약
- Verified: 2026-07-14

## 목적

AdMarket의 React와 FastAPI가 같은 API 기대 결과를 유지하면서도 각자의 코드, 테스트, Mutation 도구를 독립적으로 소유하는 방식을 정의한다.

이 저장소에서 AdMarket은 별도 예제가 아니라 주 런타임이다.

## 책임 분리

| 구분 | 프론트엔드 | 백엔드 | 함께 확인 |
|---|---|---|---|
| 실행 코드 | React 화면 상태와 FE 정책 | FastAPI 정책 API | 요청·응답 계약 |
| 일반 테스트 | Vitest | pytest | 대표 인수 시나리오 |
| Mutation 도구 | StrykerJS | Mutmut | 미탐지 결과 판단 기준 |
| 리포트 | `stryker-admarket.json` | `mutmut-admarket.json` | actual 여부와 실행 범위 |

`stryker-admarket-weak.json`은 FE 품질 리포트가 아니라, 대표 사례만 선택했을 때 발생하는 실제 `Survived`를 설명하는 별도 실습 리포트다.

FE와 BE의 mutant 수와 점수를 더하거나 평균내지 않는다. 공통으로 확인할 것은 같은 입력에 대한 기대 결과와 남은 위험이다.

## 런타임 데이터 흐름

```text
사용자 입력
  ├─ React FE 정책 즉시 계산
  └─ POST /api/policies/*
       └─ Vite proxy → FastAPI :8000
            └─ boolean 정책 응답

화면
  ├─ FE 결과
  ├─ BE 결과
  └─ match / mismatch / unreachable
```

Mutation 리포트는 이 요청 경로에서 생성하지 않는다. 사전 실행된 JSON을 `/reports`에서 읽는다.

## 프론트엔드 작업 흐름

```text
FE 정책 또는 화면 변경
  → 관련 Vitest 작성·수정
  → npm test
  → npm run lint
  → npm run build
  → 변경 production 범위 StrykerJS 실행
  → Survived / NoCoverage 검토
  → PR에 범위와 판단 기록
```

명령:

```bash
cd frontend
npm test
npm run lint
npm run build
npm run mutation
npm run mutation:weak
```

`npm run mutation`은 전체 품질 게이트이고 `npm run mutation:weak`은 테스트 누락 교육용 실행이다. StrykerJS는 빠르고 결정적인 정책·util·mapper를 우선 대상으로 한다. 브라우저 통합과 실제 사용자 흐름은 별도 E2E 계층의 책임으로 유지한다.

## 백엔드 작업 흐름

```text
FastAPI 정책 변경
  → 관련 pytest 작성·수정
  → pytest baseline 통과
  → Git Bash에서 WSL Mutmut 실행
  → Survived / no_tests / suspicious 검토
  → 필요한 테스트 또는 요구사항 보강
  → PR에 범위와 판단 기록
```

Windows baseline:

```bash
cd backend
uv run python -m pytest -q
```

Mutation 실행:

```bash
./scripts/run-mutmut-wsl.sh
```

Mutmut는 WSL Ubuntu의 캐시된 가상환경에서 실행하고 `backend/mutants/`의 증분 캐시는 유지한다.

## 네 정책의 공동 계약

| 정책 | 요청의 핵심 값 | 응답 | 중요한 위험 |
|---|---|---|---|
| 공고 참여 | `days_remaining` | `eligible` | 0 경계 누락 |
| 회사 관리 | `is_master`, `is_admin` | `allowed` | OR를 AND로 잘못 구현 |
| 계약 확정 | 양쪽 `*_agreed` | `finalizable` | AND를 OR로 잘못 구현 |
| 예산 검증 | `budget` | `invalid` | 0·비유한수 계약 누락 |

FE와 BE 결과가 다르면 Mutation 점수를 비교하기 전에 API 계약과 양쪽의 기대 결과부터 확인한다.

## PR에서 함께 볼 질문

1. 이번 변경이 지켜야 하는 비즈니스 규칙은 무엇인가?
2. 어떤 production 파일과 일반 테스트를 Mutation 범위로 실행했는가?
3. 리포트는 actual인가?
4. Survived 또는 미실행 결과가 남았다면 이유가 무엇인가?
5. 수용하거나 제외한 결과의 근거는 어디에 기록했는가?

## PR 기록 예시

```text
Business rule
- days_remaining == 0에도 공고 참여 가능

Mutation scope
- FE: bidding policy + related Vitest / StrykerJS
- BE: bidding policy + focused pytest / Mutmut

Runtime contract
- POST /api/policies/bidding
- {"days_remaining": 0} -> {"eligible": true}

Result
- FE report: actual, unresolved 0
- BE report: actual, unresolved 0
- Accepted/skipped: 없음
```

## 중단 조건

- 일반 테스트 baseline 실패
- FE와 BE의 API 기대 결과 불일치
- 리포트가 missing 또는 error
- Mutation 대상과 테스트 범위가 기록되지 않음
- 미탐지 결과를 분류하지 않고 점수만 보고 승인

Mutation Testing은 기존 unit, integration, E2E를 대체하지 않는다. 변경한 정책에서 테스트가 작은 동작 차이를 실제로 발견하는지 확인하는 추가 품질 게이트다.
