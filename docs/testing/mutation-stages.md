# Mutation 실행 및 리포트 계약

- Status: Active
- Authority: AdMarket 테스트·리포트 품질 계약
- Verified: 2026-07-14

## 범위

- React의 네 AdMarket 정책과 관련 Vitest
- FastAPI의 같은 네 정책과 관련 pytest
- StrykerJS가 생성하는 FE Mutation Testing Elements JSON/HTML
- Mutmut가 생성하는 BE CI 통계 JSON
- 브라우저가 읽는 두 품질 리포트와 별도 weak 리포트의 구조와 출처 상태

## 일반 테스트 baseline

Mutation 결과를 보기 전에 다음 명령이 모두 성공해야 한다.

```bash
./scripts/test.sh
```

이 명령은 다음을 실행한다.

- FE Vitest
- FE ESLint
- FE Vite build
- BE pytest
- BE Ruff

baseline 실패 상태에서는 Mutation score를 해석하지 않는다.

## 리포트 생성 계약

```bash
./scripts/generate-reports.sh
```

생성 결과:

| 도구 | 원본 결과 | 브라우저 경로 |
|---|---|---|
| StrykerJS | `frontend/public/reports/stryker-admarket.json` 및 HTML | 동일 경로 |
| StrykerJS weak suite | `frontend/public/reports/stryker-admarket-weak.json` 및 HTML | 동일 경로 |
| Mutmut | `backend/mutants/mutmut-cicd-stats.json` | `frontend/public/reports/mutmut-admarket.json` |

Mutmut 통계는 복사하되 `backend/mutants/` 캐시를 삭제하지 않는다. 증분 실행 결과와 개발자 검토 흐름을 유지하기 위해서다.

## 검증 계약

```bash
(cd backend && uv run --locked --extra dev python ../scripts/verify_reports.py)
```

검증기는 다음을 확인한다.

### StrykerJS

- JSON을 파싱할 수 있다.
- `files.*.mutants`에 유효한 mutant가 하나 이상 있다.
- `Survived`, `NoCoverage`, `Timeout`, 실행 오류, 미완료 상태가 없다.
- 상태별 수치를 출력한다.

### StrykerJS weak suite

- 같은 production 정책 파일을 대상으로 한다.
- `representativeMutants.test.js`만 선택한 별도 실제 실행이어야 한다.
- `Killed`와 `Survived`가 모두 하나 이상 있어야 한다.
- 현재 계약인 `18 Killed / 3 Survived`와 survivor의 `true`, `true`, `false` 상수 반환을 확인한다.
- 이 결과는 테스트 누락 설명용이며 품질 게이트 점수와 합산하지 않는다.

### Mutmut

- JSON을 파싱할 수 있다.
- `total`이 1 이상이다.
- `killed == total`이다.
- `survived`, `no_tests`, `skipped`, `suspicious`, `timeout`, `segfault`, 사용자 중단 수가 0이다.

raw mutant 총수는 도구 간 공통 분모가 아니다. 검증기는 두 수를 비교하거나 합치지 않는다.

## 화면 출처 상태

| 상태 | 의미 | 품질 판단 가능 여부 |
|---|---|---|
| `actual` | 품질 게이트 JSON을 정상적으로 읽음 | 가능 |
| `lab` | 별도 weak JSON을 정상적으로 읽음 | 문제 사례 설명만 가능 |
| `missing` | 리포트 없음 | 불가 |
| `error` | JSON 파싱 또는 계약 검증 실패 | 불가 |

발표와 PR 품질 증거에는 actual만 사용한다. lab은 실제 실행 결과지만 의도적으로 제한한 테스트이므로 문제 사례 설명에만 사용한다. missing과 error에서는 점수를 표시하거나 품질 근거로 사용하지 않는다.

## 실행 범위 원칙

1. production 코드만 변이하고 테스트 코드는 변이하지 않는다.
2. 빠르고 결정적인 정책 함수를 우선 대상으로 한다.
3. API·DB·브라우저 E2E 전체를 모든 mutant마다 반복하지 않는다.
4. 변경 범위가 넓어지면 대상과 실행 시간을 PR에 기록한다.
5. 제외한 변이가 있으면 설정과 PR에 이유를 남긴다.

## 미탐지 결과 분류

Survived 또는 미실행 결과는 다음 중 하나로 분류한다.

- 테스트 입력 누락
- assertion 누락 또는 과도하게 느슨한 assertion
- 요구사항 질문
- 정상 코드와 관찰 결과가 같은 등가 변이
- 현재 PR 범위 밖
- 비결정적 테스트 또는 timeout

무조건 테스트를 추가하지 않는다. 의미 있는 동작 차이를 구분해야 하는 경우에만 테스트를 보강한다.

## 변경 시 체크리스트

1. 정책과 API 계약을 먼저 문서화한다.
2. FE와 BE 일반 테스트를 각각 수정한다.
3. 양쪽 baseline을 통과시킨다.
4. Mutation 대상을 변경 production 파일로 제한한다.
5. 두 품질 리포트와 weak 실습 리포트를 다시 생성한다.
6. 검증기를 통과시킨다.
7. UI에서 두 품질 카드가 actual이고 weak 카드가 lab인지 확인한다.
8. PR에 범위와 미탐지 결과 판단을 기록한다.

## 중단 조건

- baseline 실패
- API 계약 불일치
- report parser 실패
- actual이 아닌 리포트로 품질을 주장
- 미탐지 결과가 있는데 이유 없이 승인
- raw score로 FE와 BE 또는 도구의 우열을 판단
