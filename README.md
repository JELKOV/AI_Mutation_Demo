# AdMarket AI 테스트 품질 검증 데모

AI가 만든 테스트가 단순히 통과하는지에서 멈추지 않고, 실제 비즈니스 규칙의 작은 오류까지 구분하는지 보여 주는 실행형 Mutation Testing 프로젝트다.

이 저장소의 주 실행 대상은 AdMarket 애플리케이션 하나다.

- 프론트엔드: React + Vite + Vitest + StrykerJS
- 백엔드: FastAPI + pytest + Mutmut
- 로컬 런타임: FastAPI `127.0.0.1:8000`, Vite `127.0.0.1:4173`
- 발표 리포트: `frontend/public/reports/`

화면, API, 테스트, Mutation 리포트는 모두 동일한 네 가지 AdMarket 정책을 기준으로 동작한다.

## 한눈에 보는 구조

```text
브라우저
  └─ React 발표 UI :4173
       ├─ FE 정책을 즉시 계산
       ├─ /api/policies/* 요청
       │    └─ Vite proxy → FastAPI :8000
       ├─ FE 결과와 BE 응답의 일치 여부 표시
       └─ /reports/*.json 로드

사전 검증 흐름
  ├─ Vitest → StrykerJS
  │    └─ frontend/public/reports/stryker-admarket.json
  └─ pytest → Mutmut (WSL)
       └─ backend/mutants/mutmut-cicd-stats.json
            └─ frontend/public/reports/mutmut-admarket.json 으로 복사
```

화면은 실제 API를 호출하지만 Mutation 도구를 요청 시점에 실행하지 않는다. Mutation Testing은 사전에 수행하고, 브라우저는 생성된 정적 JSON을 읽는다. 이 분리는 발표 중 긴 작업을 기다리지 않게 하고, 현재 코드의 동작과 테스트 품질 증거를 서로 명확하게 구분한다.

## 네 가지 정책

| 정책 | 정상 규칙 | 대표 변이 | 필요한 테스트 설계 |
|---|---|---|---|
| 공고 참여 | 마감 당일 `days_remaining == 0`도 참여 가능 | `>= 0` → `> 0` | 정확한 경계값 |
| 회사 관리 | master 또는 admin이면 허용 | `or` → `and` | OR 결정표 |
| 계약 확정 | 요청자와 파트너가 모두 동의해야 함 | `and` → `or` | AND 상태표 |
| 예산 검증 | 0보다 큰 유한수만 정상 | 경계·논리 연산 변경 | 입력 계약 |

핵심은 테스트 개수가 아니다. 정상 구현과 잘못된 구현을 구분하는 입력과 assertion이 있는지가 핵심이다.

## 요구 환경

- Windows 10/11
- Git Bash
- Node.js 20 이상
- npm
- Python 3.12 이상
- uv
- WSL2와 Ubuntu
- WSL Ubuntu의 `python3`, `venv`, `pip`

Mutmut는 프로세스 `fork`가 필요하므로 Windows 네이티브 Python에서 실행하지 않는다. Git Bash 스크립트가 `wsl.exe`를 호출해 Ubuntu 안의 캐시된 가상환경에서 실행한다.

기본 WSL 설정은 다음과 같으며 환경 변수로 바꿀 수 있다.

```bash
export WSL_DISTRIBUTION=Ubuntu
export WSL_USER=root
```

## 빠른 시작

모든 명령은 저장소 루트의 Git Bash에서 실행한다.
이미 개발 서버를 실행 중이라면 해당 터미널에서 `Ctrl+C`로 종료한 뒤 설치한다.

```bash
./scripts/setup.sh
./scripts/test.sh
./scripts/generate-reports.sh
./scripts/start.sh --require-reports
```

브라우저에서 `http://127.0.0.1:4173`을 연다. API 상태는 `http://127.0.0.1:8000/health`에서 확인할 수 있다.

각 스크립트의 역할은 다음과 같다.

| 스크립트 | 역할 |
|---|---|
| `scripts/setup.sh` | FE/BE 의존성 설치, WSL Mutmut 환경 준비 |
| `scripts/test.sh` | Vitest, ESLint, Vite build, pytest, Ruff baseline 실행 |
| `scripts/run-mutmut-wsl.sh` | WSL에서 Mutmut 실행 및 CI 통계 생성 |
| `scripts/generate-reports.sh` | StrykerJS·Mutmut 실행, 브라우저용 리포트 배치와 검증 |
| `scripts/start.sh` | FastAPI와 Vite를 함께 시작하고 종료 시 정리 |
| `scripts/verify_reports.py` | 두 JSON의 구조와 미탐지 결과가 없는지 검사 |

`setup.sh`와 `generate-reports.sh`는 패키지 설치 또는 Mutation 실행 때문에 시간이 걸릴 수 있다. 발표 직전에 처음 실행하지 않는다.

## 개발 중 자주 쓰는 명령

### 일반 테스트만 확인

```bash
./scripts/test.sh
```

Mutation 결과는 baseline이 green일 때만 해석한다. 일반 테스트가 실패하면 먼저 해당 실패를 해결한다.

### 프론트엔드만 실행

```bash
cd frontend
npm test
npm run lint
npm run build
npm run mutation
```

### 백엔드만 실행

```bash
cd backend
uv run python -m pytest -q
uv run python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Mutmut만 실행

```bash
./scripts/run-mutmut-wsl.sh
```

캐시는 `backend/mutants/`에 유지한다. 스크립트는 정상적인 증분 실행을 위해 이 디렉터리를 삭제하지 않는다.

### 리포트만 검증

```bash
uv run --project backend python scripts/verify_reports.py
```

## API 계약

### 상태 확인

```http
GET /health
```

```json
{"status":"ok"}
```

### 공고 참여

```http
POST /api/policies/bidding
Content-Type: application/json

{"days_remaining":0}
```

```json
{"eligible":true}
```

### 회사 관리

```http
POST /api/policies/company-management
Content-Type: application/json

{"is_master":true,"is_admin":false}
```

```json
{"allowed":true}
```

### 계약 확정

```http
POST /api/policies/contract-finalization
Content-Type: application/json

{"requester_agreed":true,"partner_agreed":true}
```

```json
{"finalizable":true}
```

### 예산 검증

```http
POST /api/policies/budget-validation
Content-Type: application/json

{"budget":0.01}
```

```json
{"invalid":false}
```

브라우저의 입력 계약 데모를 위해 예산 API는 `"NaN"`, `"Infinity"`, `"-Infinity"` 문자열도 받는다. 이 값들은 모두 잘못된 예산으로 판정한다.

## 화면에서 리포트를 읽는 법

각 도구 카드에는 데이터 출처가 표시된다.

- `actual`: 생성된 JSON을 정상적으로 읽었다.
- `missing`: 사용할 실제 리포트 파일이 없다.
- `error`: 파일은 있지만 파싱 또는 계약 검증에 실패했다.

최종 발표에서는 두 카드 모두 `actual`이어야 한다. `missing`과 `error` 상태에서는 예비 점수를 만들지 않으며 품질 결과를 해석하지 않는다.

StrykerJS와 Mutmut의 raw mutant 수 또는 점수를 서로 비교하지 않는다. 언어, 연산자, 변이 범위가 다르기 때문이다. 각 결과는 자기 실행 범위 안에서 `Survived`, `NoCoverage`, `no_tests` 같은 미해결 항목이 남았는지 확인하는 근거로 사용한다.

## 프로젝트 구조

```text
AI_Mutation_Demo/
├─ frontend/
│  ├─ src/                         # React UI와 FE 정책
│  ├─ tests/                       # Vitest
│  └─ public/reports/              # 브라우저가 읽는 리포트
├─ backend/
│  ├─ app/main.py                  # FastAPI entrypoint
│  ├─ app/...                      # BE 정책
│  ├─ tests/                       # pytest
│  └─ mutants/                     # Mutmut 증분 캐시와 통계
├─ scripts/                        # Git Bash 운영 명령
├─ docs/                           # 아키텍처·운영·근거 문서
├─ README.md
└─ PRESENTATION.md
```

## 테스트 품질 해석 원칙

1. 먼저 일반 테스트 baseline을 통과시킨다.
2. 변경한 빠르고 결정적인 정책 코드만 mutation 범위로 잡는다.
3. `Survived`를 무조건 테스트 추가로 처리하지 않는다.
4. 테스트 누락, 요구사항 누락, 등가 변이, 범위 밖 중 하나로 분류한다.
5. PR에는 점수 하나가 아니라 실행 범위와 남은 판단을 기록한다.
6. FE와 BE가 같은 점수를 만들 필요는 없지만 API 계약의 기대 결과는 같아야 한다.

Mutation Testing은 unit test, integration test, 브라우저 E2E를 대체하지 않는다. 선택한 작은 코드 변경에 현재 테스트가 민감한지를 확인하는 추가 검증이다.

## 관련 문서

- 발표 운영안: [PRESENTATION.md](./PRESENTATION.md)
- 런타임과 협업 흐름: [docs/company-workflows.md](./docs/company-workflows.md)
- Mutation 및 리포트 계약: [docs/testing/mutation-stages.md](./docs/testing/mutation-stages.md)
- 백엔드 Mutmut 운영 결정: [docs/testing/python-mutator-decision.md](./docs/testing/python-mutator-decision.md)
- 연구 근거와 과장 방지 표현: [docs/research-evidence.md](./docs/research-evidence.md)
