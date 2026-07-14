# 백엔드 Mutation 도구 운영 결정

- Status: Active
- Decision: FastAPI + pytest + Mutmut, Windows에서는 WSL 실행
- Verified: 2026-07-14

## 결론

AdMarket 백엔드의 Mutation 도구는 Mutmut 하나로 운영한다.

- 일반 테스트: pytest
- Mutation 실행: Mutmut 3.6.0
- Windows 진입점: Git Bash의 `scripts/run-mutmut-wsl.sh`
- 실제 실행 환경: WSL Ubuntu
- 결과: `backend/mutants/mutmut-cicd-stats.json`

Mutmut는 AI 전용 도구가 아니다. AI 또는 사람이 작성한 pytest가 production 코드의 작은 동작 변경을 발견하는지 결정론적으로 확인한다.

## WSL을 사용하는 이유

현재 Mutmut는 프로세스 `fork`가 가능한 환경이 필요하다. Windows 네이티브 Python에서 억지로 실행 경로를 만들지 않고 WSL Ubuntu를 표준 실행 환경으로 둔다.

기본값:

```bash
export WSL_DISTRIBUTION=Ubuntu
export WSL_USER=root
```

다른 배포판 또는 사용자를 쓰는 개발자는 환경 변수를 바꾼다.

## 환경 준비

```bash
./scripts/setup.sh
```

WSL 쪽에는 uv를 요구하지 않는다. 스크립트가 `python3`로 캐시된 venv를 만들고 다음을 설치한다.

- editable AdMarket backend
- Mutmut 고정 버전
- pytest와 테스트 의존성

가상환경은 WSL 사용자의 홈 아래 캐시에 두어 Windows `.venv`와 섞지 않는다.

## 일반 실행

```bash
./scripts/run-mutmut-wsl.sh
```

내부 흐름:

```text
Git Bash
  → wsl.exe -d <distribution> -u <user>
  → backend 디렉터리 이동
  → mutmut run
  → mutmut results
  → mutmut export-cicd-stats
```

환경만 준비하려면 다음을 사용한다.

```bash
./scripts/run-mutmut-wsl.sh --prepare-only
```

## 캐시 원칙

Mutmut는 `backend/mutants/`를 증분 캐시와 결과 디렉터리로 사용한다.

- 자동 스크립트에서 이 디렉터리를 삭제하지 않는다.
- 결과가 예상과 다르면 먼저 현재 source/test 범위와 Mutmut 결과를 확인한다.
- 캐시 삭제를 일반적인 문제 해결 단계로 문서화하지 않는다.
- 선택한 mutant를 원본에 적용하는 변경 명령은 자동화에 넣지 않는다.

## 결과 해석

`export-cicd-stats`의 주요 필드:

| 필드 | 의미 |
|---|---|
| `total` | 선택한 전체 mutant 수 |
| `killed` | 테스트가 발견한 수 |
| `survived` | 테스트가 놓친 수 |
| `no_tests` | 연결된 테스트가 없는 수 |
| `suspicious` | 안정적인 판정이 필요한 수 |
| `timeout` | 제한 시간 내 끝나지 않은 수 |
| `skipped` | 실행하지 않은 수 |
| `segfault` | 프로세스 비정상 종료 수 |

최종 리포트 계약은 `killed == total`이고 나머지 미해결 상태가 0인 것이다. 숫자 자체보다 어떤 policy와 pytest를 대상으로 실행했는지 함께 기록한다.

## 우선 대상

- 기간·금액 경계
- 권한 OR 조합
- 양쪽 동의 AND 상태
- 유효/무효 입력 계약
- 빠르고 결정적인 service/policy 함수

모든 mutant마다 실제 DB, Redis, 외부 gateway, 브라우저 E2E를 반복하는 구성은 피한다. 통합 계층은 기존 테스트의 책임으로 유지한다.

## PR 기록

```text
Backend mutation
- target: app/.../admarket policy
- baseline: focused pytest passed
- tool: Mutmut on WSL
- report: backend/mutants/mutmut-cicd-stats.json
- survived/no_tests/suspicious: 0
- accepted/skipped: 없음
```

## 실패 시 확인 순서

1. `cd backend && uv run python -m pytest -q`가 통과하는가?
2. WSL 배포판과 사용자가 올바른가?
3. WSL에 `python3`, `venv`, `pip`가 있는가?
4. backend가 캐시된 venv에 editable로 설치됐는가?
5. `pyproject.toml`의 mutation 대상과 pytest 선택 범위가 현재 변경과 맞는가?
6. `mutmut results --all true`에 어떤 상태가 남았는가?

도구 실행 오류와 테스트가 실제 결함을 놓친 Survived를 같은 문제로 취급하지 않는다.
