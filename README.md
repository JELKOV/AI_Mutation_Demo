# AdMarket Mutation Testing Demo

React와 FastAPI로 같은 AdMarket 정책을 실행하고, 기존 테스트가 작은 코드 오류를 실제로 발견하는지 확인하는 발표용 프로젝트다.

## 핵심 구성

| 구분 | 런타임 | 일반 테스트 | Mutation 도구 |
|---|---|---|---|
| 프론트엔드 | React + Vite | Vitest | StrykerJS |
| 백엔드 | FastAPI | pytest | Mutmut |

화면에서 다루는 정책은 네 가지다.

- 입찰 마감일 경계: 마감 당일 `0` 포함
- 회사 관리 권한: Master 또는 Admin
- 계약 확정: 요청자와 파트너 모두 동의
- 예산 검증: 0보다 큰 유한수

## 실행 방법

Windows의 Git Bash에서 실행한다. Node.js 20 이상, Python 3.12 이상, uv, WSL2 Ubuntu가 필요하다.

```bash
cd /c/Users/tvcf_project/AI_Mutation_Demo

./scripts/setup.sh
./scripts/test.sh
./scripts/generate-reports.sh
./scripts/start.sh --require-reports
```

브라우저에서 다음 주소를 연다.

```text
http://127.0.0.1:4173
```

이미 개발 서버가 실행 중이면 해당 터미널에서 `Ctrl+C`로 종료한 뒤 다시 시작한다.

## 어떻게 돌아가는가

### 1. 화면을 조작할 때

```text
사용자 입력
  ├─ React가 프론트엔드 정책을 즉시 계산
  └─ POST /api/policies/*
       └─ Vite proxy
            └─ FastAPI :8000
                 └─ 백엔드 정책 함수 실행

화면
  ├─ 정상 FE 결과와 정상 BE 결과가 같은지 표시
  └─ 정상 구현과 대표 mutant가 같은 결과인지 다른 결과인지 별도 표시
```

예를 들어 입찰 마감일을 `0`으로 선택하면 다음 두 계산이 실행된다.

```text
FE JavaScript: daysRemaining >= 0 → true
BE FastAPI:    days_remaining >= 0 → true
화면 결과:     FE/BE 정책 일치
```

### 2. Mutation 리포트를 만들 때

```text
Vitest 전체 26개 → StrykerJS → FE 품질 게이트 리포트
대표 사례 8개만 → StrykerJS → 실제 Survived 실습 리포트
pytest baseline → Mutmut(WSL) → BE 품질 게이트 리포트
                              ↓
                  React 공개 리포트 경로로 복사
```

Mutation 도구는 화면 입력마다 실행되지 않는다. 발표 전에 리포트를 생성하고, 화면은 생성된 JSON을 읽어서 보여 준다.

## 화면에서 볼 것

1. 정상 규칙과 대표 mutant
2. 정상 구현과 mutant가 같은 결과를 내는 사례
3. 정상 구현과 mutant가 다른 결과를 내는 사례
4. 정상 FE와 정상 BE의 API 계약 일치 여부
5. StrykerJS와 Mutmut의 실제 리포트
6. 대표 사례만 사용해 실제 `Survived 3`이 발생한 취약 테스트 리포트

대표 mutant 비교는 발표용 시뮬레이션이고, 실제 `Killed`와 `Survived`는 JSON 리포트에서만 판정한다. 취약 테스트 리포트는 동일한 production 파일을 별도로 실행한 실제 결과지만 품질 게이트에는 합산하지 않는다.

리포트 상태가 `ACTUAL REPORT`일 때만 결과를 해석한다. `REPORT MISSING` 또는 `REPORT ERROR`에서는 점수를 표시하지 않는다.

## 명령어 역할

| 명령 | 역할 |
|---|---|
| `./scripts/setup.sh` | FE·BE·WSL Mutmut 환경 준비 |
| `./scripts/test.sh` | Vitest, ESLint, Vite build, pytest, Ruff 실행 |
| `./scripts/generate-reports.sh` | StrykerJS 품질·취약 테스트와 Mutmut 실행 및 리포트 검증 |
| `./scripts/start.sh --require-reports` | FastAPI와 React를 함께 실행 |

내부 명령, 공식 문서, 올바른·잘못된 실행 사례는 [Git Bash 스크립트 명령 가이드](./docs/testing/script-commands.md)에 정리되어 있다.

## 현재 검증 결과

```text
Vitest        26 passed
pytest        38 passed
StrykerJS     21/21 killed
Mutmut         9/9 killed
Stryker weak  18 killed / 3 survived
```

StrykerJS와 Mutmut의 품질 게이트 mutant 수는 언어와 변이 방식이 다르므로 서로 비교하거나 합산하지 않는다. `Stryker weak`은 대표 사례 8개만 골라 테스트 누락을 재현한 별도 교육 실행이다.

## 주요 파일

```text
frontend/src/App.jsx                      발표 화면
frontend/src/domain/admarketPolicy.js    FE 정책
frontend/src/demo/representativeMutants.js  발표용 대표 mutant 비교
frontend/tests/admarketPolicy.test.js    Vitest
frontend/tests/representativeMutants.test.js  같은·다른 결과 사례 검증
frontend/stryker.config.mjs              StrykerJS 설정
frontend/stryker.weak.config.mjs         실제 Survived 재현용 별도 설정

backend/app/main.py                      FastAPI
backend/app/core/admarket_policy.py      BE 정책
backend/tests/                           pytest
backend/pyproject.toml                   Mutmut 설정
```

발표 진행은 [PRESENTATION.md](./PRESENTATION.md)를 따른다. 상세 운영 기준은 [docs/company-workflows.md](./docs/company-workflows.md)와 [docs/testing/mutation-stages.md](./docs/testing/mutation-stages.md)를 참고한다.
