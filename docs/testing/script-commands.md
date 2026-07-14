# Git Bash 스크립트 명령 가이드

- Status: Active
- Authority: AdMarket 로컬 실행 명령 계약
- Verified: 2026-07-14

## 한 가지 실행 원칙

사용자가 직접 실행하는 명령은 프로젝트 루트에서 `scripts/*.sh`로 통일한다.

```bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
```

```bash
./scripts/setup.sh
./scripts/test.sh
./scripts/generate-reports.sh
./scripts/start.sh --require-reports
```

루트에는 `package.json`과 `pyproject.toml`이 없다. 스크립트가 각각 `frontend/`와 `backend/`로 이동해 올바른 명령을 실행한다.

## 사용자 명령

| 명령 | 실행 시점 | 성공 기준 |
|---|---|---|
| `./scripts/setup.sh` | 최초 실행 또는 의존성 변경 후 | FE·BE·WSL 환경 준비 완료 |
| `./scripts/test.sh` | 코드 변경 후 | Vitest·ESLint·Vite build·pytest·Ruff 전부 통과 |
| `./scripts/generate-reports.sh` | 테스트 또는 정책 변경 후 | 품질 게이트와 실제 Survived 실습 리포트 생성 및 검증 통과 |
| `./scripts/start.sh --require-reports` | 발표 시작 | 실제 리포트 검증 후 FastAPI와 React 실행 |
| `./scripts/start.sh` | 리포트 없이 화면 개발만 할 때 | FastAPI와 React 실행, 리포트 누락은 화면에 표시 |
| `./scripts/run-mutmut-wsl.sh` | BE Mutation만 다시 실행할 때 | WSL에서 Mutmut 통계 JSON 생성 |

## `setup.sh`: 실행 환경 준비

```text
필수 명령과 Node 20+ 확인
  → 4173 포트의 실행 중인 발표 UI 확인
  → frontend에서 npm ci
  → backend에서 uv sync --locked --extra dev
  → WSL Mutmut 캐시 환경 준비
```

내부 핵심 명령:

```bash
cd frontend
npm ci
```

```bash
cd backend
uv sync --locked --extra dev
```

```bash
./scripts/run-mutmut-wsl.sh --prepare-only
```

- [`npm ci`](https://docs.npmjs.com/cli/commands/npm-ci/)는 `package-lock.json`과 정확히 맞는 clean install이며 기존 `node_modules`를 먼저 제거한다.
- [`allowScripts`](https://docs.npmjs.com/cli/v11/commands/npm-approve-scripts/)에는 검토한 `esbuild@0.25.12` 설치 스크립트만 명시적으로 허용한다.
- [`uv sync --locked --extra dev`](https://docs.astral.sh/uv/concepts/projects/sync/)는 `uv.lock` 변경을 허용하지 않고 `[project.optional-dependencies].dev`까지 설치한다.
- 발표 UI가 실행 중이면 Windows가 `esbuild.exe`를 잠글 수 있으므로, `setup.sh`는 먼저 4173 포트를 확인하고 중단한다.

## `test.sh`: 정상 코드 baseline 검증

```text
Vitest
  → ESLint
  → Vite production build
  → pytest
  → Ruff
```

내부 핵심 명령:

```bash
cd frontend
npm test
npm run lint
npm run build
```

```bash
cd backend
uv run --locked --extra dev python -m pytest -q
uv run --locked --extra dev ruff check app tests ../scripts/verify_reports.py
```

- [`npm test`와 `npm run`](https://docs.npmjs.com/cli/using-npm/scripts/)은 `frontend/package.json`의 scripts를 실행한다.
- 이 프로젝트의 `npm test`는 [Vitest 3의 `vitest run`](https://v3.vitest.dev/guide/cli)을 호출해 watch 없이 한 번 실행하고 종료한다.
- `npm run build`는 [Vite의 `vite build`](https://vite.dev/guide/cli)를 호출해 배포 번들 생성 가능 여부를 확인한다.
- `python -m pytest -q`는 [pytest 공식 실행 방식](https://docs.pytest.org/en/stable/how-to/usage.html)이며 `-q`는 출력량을 줄인다.
- `--locked --extra dev`를 명령 자체에 포함하므로 새 `.venv`에서도 pytest와 Ruff가 누락되지 않는다.

baseline이 실패하면 Mutation 결과를 해석하지 않는다.

## `generate-reports.sh`: 테스트의 결함 판별력 검증

```text
npm run mutation
  → StrykerJS 품질 게이트 JSON·HTML 생성
  → npm run mutation:weak
  → 대표 사례 8개만 사용한 실제 Survived JSON·HTML 생성
  → WSL pytest baseline
  → Mutmut 실행
  → Mutmut 결과·CI 통계 생성
  → React 공개 경로로 복사
  → verify_reports.py
```

FE 내부 명령:

```bash
cd frontend
npm run mutation
npm run mutation:weak
```

`package.json`에서 다음 명령으로 연결된다.

```bash
stryker run stryker.config.mjs
stryker run stryker.weak.config.mjs
```

[StrykerJS 공식 사용법](https://stryker-mutator.io/docs/stryker-js/usage/)에서 `run`은 Mutation 실행 명령이고, 설정 파일로 변이 대상·테스트·reporter·품질 기준을 제한한다. 기본 설정은 전체 테스트로 `Survived 0`을 요구하고, weak 설정은 같은 production 정책에 `representativeMutants.test.js`만 적용해 `18 Killed / 3 Survived`를 의도적으로 재현한다.

BE의 WSL 내부 명령:

```bash
python -m pytest -q
python -m mutmut run
python -m mutmut results --all true
python -m mutmut export-cicd-stats
```

[Mutmut 공식 문서](https://github.com/boxed/mutmut#requirements)는 `fork` 지원 환경을 요구하므로 Windows에서는 WSL에서 실행해야 한다. `run-mutmut-wsl.sh`가 Git Bash 경로를 WSL 경로로 변환하고, 캐시된 가상환경에서 위 명령을 실행한다.

## `start.sh`: 발표 UI 실행

```text
실제 리포트 검증
  → 8000·4173 포트 확인
  → FastAPI :8000 실행
  → /health 응답 대기
  → React/Vite :4173 실행
  → Ctrl+C 시 두 프로세스 정리
```

내부 핵심 명령:

```bash
cd backend
uv run --locked python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

```bash
cd frontend
npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
```

- [Uvicorn 설정 문서](https://www.uvicorn.org/settings/)의 `module:app`, `--host`, `--port` 형식을 사용한다.
- [Vite CLI](https://vite.dev/guide/cli)의 `--strictPort`는 포트가 사용 중일 때 다른 포트로 이동하지 않고 실패하게 한다.
- npm의 `--` 뒤 인자는 `vite` 명령으로 전달된다.
- [`set -euo pipefail`](https://www.gnu.org/software/bash/manual/html_node/The-Set-Builtin.html)은 실패, 선언되지 않은 변수, pipeline 중간 실패를 숨기지 않는다.
- `trap`과 [Microsoft `taskkill`](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/taskkill)의 `/PID /T /F` 옵션으로 `Ctrl+C` 시 Git Bash 래퍼와 FastAPI·Vite 자식 프로세스를 함께 종료한다.

## 올바른 명령과 잘못된 명령

### 프로젝트 루트에서 FE 테스트

잘못된 명령:

```bash
npm test
```

루트에는 `package.json`이 없으므로 `ENOENT`가 발생한다.

올바른 통합 명령:

```bash
./scripts/test.sh
```

FE만 직접 실행할 때:

```bash
cd frontend
npm test
```

### 의존성 설치 전 FE 테스트

잘못된 순서:

```bash
cd frontend
npm test
```

`node_modules`가 없으면 `vitest` 실행 파일을 찾을 수 없다.

올바른 순서:

```bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/setup.sh
./scripts/test.sh
```

### 발표 UI 실행 중 clean install

잘못된 순서:

```bash
./scripts/start.sh --require-reports
./scripts/setup.sh
```

실행 중인 Vite가 `esbuild.exe`를 사용하므로 Windows에서는 `npm ci`가 `EPERM`으로 실패할 수 있다.

올바른 순서:

```text
Ctrl+C
```

```bash
./scripts/setup.sh
./scripts/start.sh --require-reports
```

### 발표 리포트가 없는 상태

화면 개발만 허용:

```bash
./scripts/start.sh
```

실제 Mutation 증거가 필요한 발표:

```bash
./scripts/generate-reports.sh
./scripts/start.sh --require-reports
```

## 결과 용어를 섞지 않는 법

| 영역 | 같은 경우 | 다른 경우 |
|---|---|---|
| 정상 FE와 정상 BE | 런타임 판정 일치 | 런타임 판정 불일치 |
| 정상 구현과 대표 mutant | 같은 결과·결함 구분 불가 | 다른 결과·결함 구분 가능 |
| 실제 품질 게이트 | `Killed 21/21`, `9/9` | `Survived 0` |
| 별도 weak 실제 실행 | `Killed 18` | `Survived 3` · 누락 테스트 보강 필요 |
| 리포트 출처 | `actual` | `missing` 또는 `error` |

대표 mutant 화면은 교육용 시뮬레이션이다. 실제 `Killed`와 `Survived`는 도구가 생성한 JSON에서만 판정한다. weak 리포트는 실제 Stryker 실행이지만 의도적으로 테스트를 제한했으므로 품질 게이트와 합산하지 않는다.
