# AI 테스트 품질 검증 도구

AI가 작성한 테스트가 단순히 통과하는지를 넘어, 실제 비즈니스 오류를 구분하는지 보여 주는 발표용 Mutation Testing 프로젝트다. JavaScript는 Vitest + StrykerJS를 사용한다. Python은 같은 pytest suite를 **Cosmic Ray와 Mutmut**에서 재사용한다. native Windows 발표의 기본 실습은 Cosmic Ray, Linux/WSL의 비교·일상 피드백 실습은 Mutmut 3.6.0이다.

## 두 예제를 분리한 이유

- **기본 실습**: root와 `frontend/`의 배송 예제다. 무료 배송·VIP 익일 배송·주문 확정·입력 검증으로 도구 원리와 5단계 테스트 강화를 보여 준다.
- **회사 적용 형식**: `examples/admarket/`의 별도 합성 예제다. 기본 실습에서 배운 경계값·결정표·상태표·입력 계약을 현재 FE의 co-located Vitest 구조와 BE의 `tests/unittests` 구조로 옮긴다.

실제 `admarket_next_FE`와 `admarket_fastapi_BE` 코드는 이 프로젝트에서 수정하지 않는다. 회사 예제의 정책도 production 요구사항이 아니라 적용 형식을 설명하기 위한 합성 규칙이다. 발표에서는 기본 배송 실습을 먼저 실행한 뒤 회사 예제의 구조와 결과를 보여 준다.

## 무엇을 보여 주는가

정상 코드를 작게 바꾼 뒤 같은 테스트를 다시 실행한다. 변이를 발견하면 `Killed`, 코드는 실행했지만 차이를 놓치면 `Survived`, 해당 코드가 실행되지 않으면 `NoCoverage`다.

| 위험 | 정상 코드 | 대표 변이 | 필요한 테스트 설계 |
|---|---|---|---|
| 무료 배송 경계 | `total >= 50_000` | `>` | 정확한 경계값 |
| VIP 익일 배송 | `vip || highAmount` | `&&` | OR 결정표 |
| 주문 확정 | `paid && inStock` | `||` | AND 상태표 |
| 입력 검증 | `notFinite || negative` | `&&` | 음수·NaN·무한대 계약 |

테스트는 한 번에 완성된 모습만 비교하지 않고 다음처럼 누적된다.

| 단계 | 이번에 추가하는 의미 | StrykerJS | Python 집중 변이 |
|---:|---|---:|---:|
| 1 | 대표 성공·실패 값 | 1/5 · 20% | 0/4 |
| 2 | 정확한 배송 경계 | 2/5 · 40% | 1/4 |
| 3 | OR의 한 조건만 참 | 3/5 · 60% | 2/4 |
| 4 | AND의 한 상태만 준비 | 4/5 · 80% | 3/4 |
| 5 | 비정상 입력 계약 | 5/5 · 100% | 4/4 |

StrykerJS의 발표 범위는 의도적으로 선택한 유효 변이 5개다. 그 밖의 32개는 `Stryker disable/restore` 주석으로 `Ignored` 처리하며 점수 분모에 섞지 않는다. 5개 중 하나는 1단계 대표값으로도 발견되는 조건 반전이고, 나머지 4개가 화면에서 설명하는 비즈니스 위험이다.

## 빠른 시작

기본 발표에 필요한 환경은 `uv`, Python 3.13, Node.js 20 이상이다. Node.js 22 LTS를 권장한다. 선택 실습인 Mutmut 3.6.0은 `fork`가 가능한 Linux 환경이 필요하며 Windows에서는 WSL을 사용한다.

```powershell
cd C:\Users\gram\tvcf\AI_Mutation_Demo
powershell -ExecutionPolicy Bypass -File .\setup.ps1
powershell -ExecutionPolicy Bypass -File .\demo.ps1
powershell -ExecutionPolicy Bypass -File .\start-presentation.ps1
```

발표 화면은 `http://127.0.0.1:4173`에서 열린다. 생성된 실제 JSON 리포트가 있으면 화면이 이를 읽고, 없으면 명확히 표시된 발표용 예시 데이터를 사용한다.

## 회사 적용 형식 예제

별도 예제만 한 번에 검증한다.

```powershell
# native Windows 기본 경로: FE StrykerJS + BE Cosmic Ray
.\examples\admarket\run-example.ps1

# WSL Mutmut까지 포함한 회사 형식 전체 비교
.\examples\admarket\run-example.ps1 -IncludeMutmut
```

검증된 결과는 다음과 같다.

| 예제 | 일반 테스트 | Mutation 결과 |
|---|---:|---:|
| FE · Vitest + StrykerJS | 18 passed | 21/21 Killed |
| BE · pytest + Cosmic Ray | 18 passed | 18/18 Killed |
| BE · 같은 pytest + Mutmut 3.6.0(WSL) | 18 passed | 9/9 Killed |

세 도구는 생성 operator와 대상 범위가 다르므로 21, 18, 9를 비교하거나 점수를 평균내지 않는다. 특히 같은 Python 코드에서 나온 Mutmut 9와 Cosmic Ray 18도 공통 분모가 아니다. BE 첫 Cosmic Ray 실행에서는 `budget <= 0`을 `budget <= 1`로 바꾼 변이 하나가 생존했다. `0.01`도 정상 예산이라는 경계 테스트를 FE와 BE에 보강한 뒤 모두 제거됐다.

예제 구조와 실행법은 [examples/admarket/README.md](./examples/admarket/README.md), 현재 회사 개발 방식에 맞춰 FE·BE가 각각 적용하는 흐름은 [docs/company-workflows.md](./docs/company-workflows.md)에 정리했다.

## pytest를 사용할 수 있는가?

가능하며, 이 데모에서 이미 사용 중이다.

- `mutation_demo.toml`의 공식 Cosmic Ray `test-command`가 `uv run python -m pytest tests -q -x`를 실행한다.
- 발표용 집중 실행기 `mutation_demo.py`도 각 변이마다 동일한 누적 pytest 파일을 실행한다.
- `-x`는 변이를 죽인 첫 실패에서 멈춰 반복 실행 시간을 줄인다. 원본 코드의 baseline은 전체 실패 정보를 보기 위해 `-x` 없이 실행한다.
- `pytest.mark.parametrize`로 경계표·결정표·상태표·입력 계약을 읽을 수 있는 데이터 표로 표현했다.

Cosmic Ray는 테스트 프레임워크를 강제하지 않고 설정의 `test-command`를 실행하므로 `unittest` 전용 도구가 아니다.

## Python 도구 결정: 교체가 아니라 역할 분리

공개 GitHub·PyPI 인지도 지표는 Mutmut 쪽이 더 크지만, 이것만으로 FastAPI 프로젝트의 실제 채택률이나 도구 품질을 단정할 수는 없다. 특히 PyPI 다운로드는 CI, 캐시, 미러의 영향을 받으므로 사용자 수로 읽으면 안 된다. FastAPI 공식 testing 문서는 pytest와 `TestClient` 사용법을 설명하지만 특정 mutation 도구를 표준으로 지정하지 않는다.

| 판단 기준 | Mutmut 3.6.0 | Cosmic Ray |
|---|---|---|
| 현재 데모 환경 | Linux/WSL에서 실행, native Windows 실행 불가 | native Windows에서 검증된 발표 기본 경로 |
| 개발자 피드백 | 증분 캐시, 관련 테스트 선택, `browse`·`results`·`apply` | `baseline → init → exec → report` session 기록 |
| 자동화 결과 | `export-cicd-stats`로 JSON 통계 생성 | SQLite session, text·HTML report, local·HTTP 실행 |
| 현재 버전의 범위 주의 | v3는 함수 내부 코드만 변이 | Mutmut와 operator·대상 선정 방식이 다름 |
| 이 프로젝트의 역할 | WSL/Linux에서 짧은 일상 확인과 비교 실습 | native Windows 라이브 데모와 재현 가능한 전체 session |

둘 다 AI 전용 도구는 아니다. 다만 AI가 만든 테스트를 빠르게 고쳐 가는 짧은 반복에는 Mutmut의 `browse → 테스트 보강 → run` 흐름이 편하고, 실행 계획과 결과를 session으로 남겨 재현하거나 분산 실행할 때는 Cosmic Ray가 설명하기 좋다. 그래서 Cosmic Ray를 제거하지 않고 두 흐름을 모두 남겼다.

인터넷의 예전 안내와 달리 현재 Mutmut 3.6.0은 `mutmut.cfg`가 아니라 `setup.cfg`의 `[mutmut]` 또는 `pyproject.toml`의 `[tool.mutmut]`을 사용하며, 이 저장소는 후자를 택했다. `mutmut html` 명령도 없으며, 탐색은 `mutmut browse`, CI용 통계는 `mutmut export-cicd-stats`를 사용한다.

`mutmut apply`는 선택한 mutant를 원본 파일에 쓰므로 자동 실행에는 포함하지 않았다. 직접 사용할 때는 commit된 worktree에서 diff를 확인한다.

## 자주 쓰는 명령

```powershell
# 모든 5단계 실행, 리포트 생성, 결과 계약 strict 검증
.\demo.ps1

# 한 단계만 확인
uv run python mutation_demo.py --stage 3
cd frontend
npm run test:stage3
npm run mutation:stage3

# 최종 단계만 차단형 품질 게이트로 실행
cd ..
.\quality-gate.ps1

# 리포트가 없거나 달라도 설명만 하고 종료 코드 0
uv run python scripts/verify_demo.py

# 리포트 계약 위반 시 종료 코드 1
uv run python scripts/verify_demo.py --strict

# Cosmic Ray 공식 session 전체 흐름
.\run-cosmic-session.ps1

# Mutmut 3.6.0 기본 배송 비교: -Target Shipping이 기본값
.\run-mutmut-wsl.ps1

# 회사 형식 BE만 Mutmut로 확인
.\run-mutmut-wsl.ps1 -Target AdMarket

# 기본 배송과 회사 형식 BE를 차례로 확인
.\run-mutmut-wsl.ps1 -Target All
```

`mutation_demo.py`는 발표에서 설명할 4개 위험만 빠르게 재현한다. `run-cosmic-session.ps1`은 Cosmic Ray의 공식 `baseline → init → exec → cr-report → cr-html` 흐름으로 소스에서 발견되는 전체 변이를 별도 `reports/cosmic-ray/` 세션에 실행한다. 반복 실행 때는 결과가 든 전용 session만 `init --force`로 재생성한다. 두 결과는 목적과 분모가 다르므로 같은 점수로 비교하지 않는다.

현재 공식 전체 session 결과는 **29/29 Killed, Survived 0**이다. 첫 실행에서 생존했던 우선배송의 `>= → ==`와 기준 상수 이동 변이는 비VIP 금액의 `99,999 / 100,000 / 100,001` 경계를 결정표에 보강해 제거했다. HTML 결과는 `reports/cosmic-ray/report.html`에 생성된다.

Mutmut WSL 비교 실행은 `-Target Shipping|AdMarket|All`을 지원하며 기본값은 `Shipping`이다. 각 대상에서 `run`, `results`, `export-cicd-stats`를 실행하고 생성된 JSON 계약을 확인한다. 검증 결과는 기본 배송 **9/9 Killed**, 회사 형식 BE **9/9 Killed**이며 둘 다 Survived 0이다. Shipping Mutmut 9와 Cosmic Ray 29, 회사 형식 Mutmut 9와 Cosmic Ray 18은 operator와 변이 대상이 다르므로 점수나 효과의 우열로 직접 비교하지 않는다.

## 공식 문서를 반영한 설정

- StrykerJS는 Vitest runner의 per-test coverage와 `related: true`를 사용해 각 변이에 관련된 테스트만 실행한다.
- `disableBail: true`로 HTML/JSON 리포트에 변이를 발견한 테스트 근거를 더 풍부하게 남긴다.
- 발표 실행은 `thresholds.break: null`인 report-only이고, `mutation:stage5:ci`만 100% 미달 시 실패한다.
- Cosmic Ray는 먼저 원본 테스트의 baseline을 확인하고, 공식 session 파일에 `init/exec` 결과를 보존한다.
- 현재 변이 수는 매우 작아 로컬 distributor가 더 단순하고 빠르다. HTTP 분산은 코드 복사본과 worker 관리가 필요한 실제 대규모 실행에서 도입한다.
- Mutmut는 기본 배송과 `examples/admarket/backend/`의 독립 `pyproject.toml`에 각각 `[tool.mutmut]` 범위와 pytest 선택 대상을 둔다. 회사 형식 테스트도 `from app...` import로 해당 backend 디렉터리에서 독립 실행되며, WSL/Linux에서 대상별 증분 결과를 재사용한다.

## 테스트 관리 원칙

애드마켓 백엔드 테스트의 방식에서 현재 프로젝트에 맞는 부분만 가져왔다.

- 파일 경로가 테스트 목적과 누적 단계를 설명한다.
- 테스트 이름은 구현이 아니라 기대 동작을 말한다.
- 외부 DB나 API가 없는 순수 함수 데모이므로 가짜 integration/e2e 계층, fixture, mock은 만들지 않는다.
- Python은 `mutation_demo.toml`, JavaScript는 `frontend/stryker.stages.mjs`를 단계 계약의 단일 기준으로 삼는다.
- 관리 검증기는 결과를 `[PASS] / [REVIEW] / [FAIL]`로 요약하고, 안정된 최종 단계만 CI에서 차단한다.

세부 운영 계약과 변경 방법은 [docs/testing/mutation-stages.md](./docs/testing/mutation-stages.md), Python 도구 판단 근거는 [docs/testing/python-mutator-decision.md](./docs/testing/python-mutator-decision.md), 발표 순서는 [PRESENTATION.md](./PRESENTATION.md)에 있다.

## 공식 문서 근거

- [Cosmic Ray 기본 tutorial](https://cosmic-ray.readthedocs.io/en/latest/tutorials/intro/index.html): config, baseline, session init/exec, `cr-report`, `cr-html`
- [Cosmic Ray 분산 tutorial](https://cosmic-ray.readthedocs.io/en/latest/tutorials/distributed/index.html): HTTP worker와 worker별 독립 코드 복사본
- [Mutmut 공식 문서](https://mutmut.readthedocs.io/en/latest/): WSL 요구사항, `[tool.mutmut]`, 증분 실행, `browse`·`results`·`apply`·`export-cicd-stats`
- [FastAPI testing](https://fastapi.tiangolo.com/tutorial/testing/): pytest와 `TestClient`를 사용하는 공식 테스트 방법; 특정 mutation 도구를 표준으로 지정하지 않음
- [PyPA의 PyPI 다운로드 분석 주의사항](https://packaging.python.org/en/latest/guides/analyzing-pypi-package-downloads/): 다운로드 수를 실제 사용자 수로 해석할 때의 한계
- [StrykerJS configuration](https://stryker-mutator.io/docs/stryker-js/configuration/): per-test coverage, `disableBail`, `thresholds.break`
- [StrykerJS Vitest runner](https://stryker-mutator.io/docs/stryker-js/vitest-runner/): `related`와 Vitest runner 동작
- [StrykerJS disable mutants](https://stryker-mutator.io/docs/stryker-js/disable-mutants/): `disable/restore` 주석과 `Ignored` 점수 처리

## AI 테스트 검증이 필요한 이유

- [Microsoft Research — Precise Debugging Benchmark](https://www.microsoft.com/en-us/research/publication/precise-debugging-benchmark-is-your-model-debugging-or-regenerating/): 일부 최신 모델이 76% 이상 unit test를 통과했지만 edit precision은 45% 이하였다. 45%는 사례 성공률이 아니라 필요한 수정의 비중을 보는 지표다.
- [Findings of ACL 2026 — SWE-Mutation](https://aclanthology.org/2026.findings-acl.1976/): 형식상 생성된 테스트와 실제 버그 재현·변이 탐지력 사이의 차이를 평가했다.
- [Meta — Mutation-Guided LLM-based Test Generation](https://arxiv.org/abs/2501.12862): 자체 ACH를 Messenger와 WhatsApp test-a-thon의 일반 diff·CI·리뷰 흐름에 연결한 사례다. Meta가 StrykerJS, Mutmut, Cosmic Ray 중 하나를 사용했다는 뜻은 아니다.
- [Gartner webinar](https://www.gartner.com/en/webinar/830638/1839333-use-ai-mutation-testing-to-improve-software-quality): AI 생성 unit test hardening을 기존 PR workflow에 연결하는 주제를 다룬 산업 웨비나다. 성능 효과를 입증한 실험 논문은 아니다.

발표에서 사용할 정확한 수치, 분모, 한계는 [docs/research-evidence.md](./docs/research-evidence.md)에 별도로 관리한다.
