# Mutation stage 운영 계약

- Status: Active
- Authority: Repository test and mutation contract
- Verified: 2026-07-14

## 목적

발표용 수치, 실제 테스트 파일, 변이 도구 설정이 서로 어긋나지 않게 관리한다. 일반 테스트가 통과하는 것과 변이를 탐지하는 것을 분리하고, 테스트 설계가 왜 강해지는지를 5개의 누적 단계로 보인다.

## 범위

- `src/shipping.py`의 순수 비즈니스 규칙 4개
- `frontend/src/domain/shipping.js`에서 선택한 유효 변이 5개
- Python pytest와 Cosmic Ray 집중 실행·공식 session, Mutmut WSL 비교 실행
- JavaScript Vitest와 StrykerJS JSON/HTML 리포트
- 단계 manifest와 생성 리포트의 자동 검증

이 계약은 root의 배송 **기본 실습**에만 적용한다. `examples/admarket/`는 회사 디렉터리 형식을 설명하는 별도의 완성형 합성 예제이며, 이 5단계 점수와 분모에 포함하지 않는다.

## 제외 범위

- DB, HTTP API, 메시지 큐 같은 실제 경계가 없으므로 integration/e2e 계층과 mock을 만들지 않는다.
- StrykerJS `Ignored` 32개는 발표의 네 질문과 무관한 상수·문자열·보조 반환값 변이다. 선택 변이 점수의 분모에서 제외한다.
- Python 집중 실행의 4개와 Cosmic Ray 공식 session이 발견하는 전체 변이는 목적과 분모가 달라 같은 점수로 합치지 않는다.
- Mutmut 3.6.0의 함수 내부 9개와 Cosmic Ray의 전체 29개도 operator와 탐색 범위가 달라 점수로 비교하지 않는다.
- HTTP 분산 worker는 현재 규모에서 사용하지 않는다. 여러 worker가 같은 파일을 동시에 변이하지 않도록 각각 독립 코드 복사본이 필요하기 때문이다.
- `examples/admarket/`의 FE 21개와 BE 18개 변이는 기본 실습의 5개/4개 집중 변이 또는 Python 전체 29개와 합치지 않는다.

## 단계 계약

| 단계 | 새 설계 | Python 누적 파일 | Python 기대 | JS 누적 파일 | JS 기대 |
|---:|---|---|---:|---|---:|
| 1 | 대표값 | `test_shipping_01_examples.py` | 0/4 | `shipping.stage1.representative.test.js` | 1/5 · 20% |
| 2 | 정확한 경계 | `test_shipping_02_boundary.py` | 1/4 | `shipping.stage2.boundary.test.js` | 2/5 · 40% |
| 3 | OR 결정표 + 금액 경계 | `test_shipping_03_priority_decision_table.py` | 2/4 | `shipping.stage3.priority.test.js` | 3/5 · 60% |
| 4 | AND 상태표 | `test_shipping_04_confirmation_state_table.py` | 3/4 | `shipping.stage4.confirmation.test.js` | 4/5 · 80% |
| 5 | 입력 계약 | `test_shipping_05_input_contract.py` | 4/4 | `shipping.stage5.validation.test.js` | 5/5 · 100% |

각 단계는 앞 단계 파일을 모두 포함하고 정확히 한 파일만 추가한다. 원본 코드에서는 모든 단계가 통과해야 한다.

## 단일 기준과 자동 검사

- Python 기준: `mutation_demo.toml`의 `[mutation]`, `[[mutation.stages]]`, `[[mutation.scenarios]]`
- Python parser: `mutation_suite.py`; 연속 stage id, 누적 파일, 실제 파일 경로, 탐지 단계와 기대 killed 수를 검증한다.
- JavaScript 기준: `frontend/stryker.stages.mjs`; 누적 testFiles와 기대 active/killed/survived/noCoverage/score를 만든다.
- 생성 결과 검사: `scripts/verify_demo.py`; Stryker JSON의 실제 상태가 선언된 단계 계약과 맞는지 확인한다.

관리 검증 결과는 다음 의미다.

- `[PASS]`: manifest 또는 리포트가 계약과 일치한다.
- `[REVIEW]`: 기본 report-only 실행에서 리포트 누락이나 불일치를 발견했다. 종료 코드는 0이다.
- `[FAIL]`: `--strict`에서 같은 문제를 발견했다. 종료 코드는 1이다.

## 실행 명령

```powershell
# 모든 일반 테스트
uv run pytest -q
cd frontend
npm test

# 단계 하나
cd ..
uv run python mutation_demo.py --stage 4
cd frontend
npm run mutation:stage4

# 5단계 전체 발표 리포트
cd ..
.\demo.ps1

# report-only / blocking 결과 계약
uv run python scripts/verify_demo.py
uv run python scripts/verify_demo.py --strict

# 최종 CI형 품질 게이트
.\quality-gate.ps1

# Cosmic Ray 전체 discovery session
.\run-cosmic-session.ps1

# Mutmut 3.6.0 · WSL 필요 · 기본/회사 예제 각각 독립 cache
.\run-mutmut-wsl.ps1 -Target Shipping
.\run-mutmut-wsl.ps1 -Target AdMarket
.\run-mutmut-wsl.ps1 -Target All
```

## 도구 설정 결정

### Cosmic Ray

- 공식 `[cosmic-ray]` 설정의 `test-command`는 `uv run python -m pytest tests -q -x`다. Cosmic Ray가 만든 하위 프로세스도 프로젝트 가상환경을 확실히 사용하게 한다.
- baseline에서 원본 코드가 실패하면 변이 결과는 무의미하므로 즉시 중단한다.
- 집중 실행도 변이마다 같은 누적 pytest 파일을 실행하고 첫 실패에서 멈추는 `-x`를 쓴다.
- 공식 session은 변경된 코드나 테스트에 대해 매번 새로 `init`한다. 자동화 스크립트는 전용 `reports/cosmic-ray/session.sqlite`만 `init --force`로 재생성한다.
- 2026-07-14 전체 session 검증 결과는 29/29 Killed, Survived 0이다. `cr-html` 결과는 `reports/cosmic-ray/report.html`에 둔다.

### Mutmut

- Mutmut 3.6.0은 `fork`를 사용하므로 native Windows에서 실행하지 않고 `run-mutmut-wsl.ps1`을 통해 Ubuntu WSL에서 실행한다.
- root `pyproject.toml`의 `[tool.mutmut]`은 기본 배송 `src/`와 누적 5단계 pytest 파일을 선택한다.
- 회사 형식 예제는 `examples/admarket/backend/pyproject.toml`과 자기 `mutants/` cache를 사용해 기본 예제와 섞이지 않는다.
- 현재 CLI에는 `mutmut html`이 없다. `results`로 목록을 보고, 대화형 검토에는 `browse`, CI 계약에는 `export-cicd-stats` JSON을 쓴다.
- 2026-07-14 실제 WSL 검증 결과는 기본 배송 9/9 Killed, 회사 형식 backend 9/9 Killed다.
- 단계별 테스트 일부만 실행하면 아직 호출되지 않은 함수의 변이는 `NoTests`일 수 있다. 최종 결과 검증은 Killed뿐 아니라 Survived, NoTests, Suspicious, Timeout, Skipped, Segfault도 함께 확인한다.
- Mutmut와 Cosmic Ray의 raw total은 공통 분모가 아니다. 선택 근거는 [Python Mutation 도구 선택 기록](python-mutator-decision.md)을 따른다.

### StrykerJS

- production 파일만 `mutate`하고 테스트 파일은 변이하지 않는다.
- Vitest runner의 per-test coverage와 `related: true`를 사용한다.
- `disableBail: true`로 `killedBy` 근거를 최대한 남긴다.
- 발표용 설정은 `break: null`, CI 전용 stage 5는 `break: 100`이다.
- HTML과 JSON을 모두 생성하며 UI는 JSON의 `coveredBy`와 `killedBy`를 읽는다.

## 변경 시 체크리스트

1. 새로운 비즈니스 위험이면 정상 규칙, 대표 변이, 이를 구분하는 입력을 먼저 문서화한다.
2. 단계 테스트 파일과 manifest를 함께 변경한다.
3. 원본 일반 테스트가 모든 단계에서 통과하는지 확인한다.
4. 실제 변이 결과가 기대 단계에서만 바뀌는지 확인한다.
5. report-only 검증으로 수치 변화를 검토한다.
6. 의도한 변화라면 UI 설명과 이 문서를 갱신한다.
7. 마지막으로 strict/quality gate를 통과시킨다.

## 중단 조건

- 원본 코드 baseline 실패
- 단계가 앞 단계 테스트를 잃음
- 기대하지 않은 단계에서 변이가 죽거나 생존함
- Stryker 유효 변이 수 또는 `Ignored` 범위가 설명 없이 변경됨
- 실제 JSON 대신 fallback 데이터인 상태로 최종 발표 리허설을 진행함
