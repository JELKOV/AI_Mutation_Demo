# 최종 40분 발표 운영안

## 발표 제목

**테스트는 통과했는데, 오류를 잡을 수 있는가?**

부제: **AdMarket FE·BE를 Mutation Testing으로 함께 검증하기**

- 대상: 프론트엔드·백엔드 개발자
- 시간: 발표 38분 + 질문 또는 시간 보정 2분
- 핵심 질문: AI가 만든 테스트가 정상 코드와 작은 오류를 실제로 구분하는가?
- 핵심 결론: 테스트와 도구는 각 팀이 소유하고, 비즈니스 위험·API 계약·미탐지 결과의 판단 기준은 함께 관리한다.

이 문서의 `00:00-38:00`만 실제 발표 범위다. 뒤의 운영 메모와 질문 답변은 발표자용 부록이다.

## 이 발표가 보여 주는 것

1. React가 네 AdMarket 정책의 FE 결과를 즉시 계산한다.
2. 같은 입력을 FastAPI에 보내 BE 판정과 비교한다.
3. Vitest 뒤에서 StrykerJS가 FE 테스트의 판별력을 확인한다.
4. 같은 방식으로 pytest 뒤에서 Mutmut가 BE 테스트의 판별력을 확인한다.
5. 실제 JSON 리포트를 화면에 표시하고 미탐지 결과를 사람이 해석한다.

## 이 발표가 주장하지 않는 것

- Mutation score 100%가 제품 무결성을 보장한다.
- FE와 BE의 mutant 수나 점수를 직접 비교할 수 있다.
- Mutation Testing이 integration test나 E2E test를 대체한다.
- AI가 요구사항과 assertion을 최종 결정한다.
- 누락되거나 잘못된 리포트를 실제 검증 결과로 사용할 수 있다.
- 모든 PR에서 전체 저장소를 mutation 해야 한다.

## 전체 시간표

| 시간 | 구간 | 핵심 결과 | 화면 |
|---:|---|---|---|
| 00:00-03:00 | 문제 제기 | 테스트 통과와 오류 판별력은 다름 | Notion 1 |
| 03:00-06:00 | Mutation Testing | Killed·Survived·미실행 상태 이해 | Notion 2 |
| 06:00-10:00 | 최종 아키텍처 | React → API → FastAPI와 사전 리포트 흐름 | Notion 3 |
| 10:00-12:00 | 화면 안내 | 정책·FE/BE 판정·리포트 카드 읽기 | 브라우저 |
| 12:00-17:00 | 경계값 | 마감 당일 `0`의 의미 | 브라우저 |
| 17:00-20:00 | OR 결정표 | master/admin 한 조건만 참인 행 | 브라우저 |
| 20:00-23:00 | AND 상태표 | 한쪽만 동의한 실패 행 | 브라우저 |
| 23:00-26:00 | 입력 계약 | 0.01·0·NaN·Infinity | 브라우저 |
| 26:00-30:00 | 리포트 해석 | actual/missing/error와 미탐지 결과 | 브라우저 |
| 30:00-34:00 | 코드·테스트 구조 | FE/BE 소유권과 API 계약 | IDE 또는 Notion 4 |
| 34:00-38:00 | 현업 운영과 결론 | baseline → mutation → 사람 판단 → PR | Notion 5 |
| 38:00-40:00 | 질문·보정 | 질문 1~2개 또는 앞 구간 흡수 | Notion 5 |

시간 기준은 세 개만 기억한다.

- 12분에는 반드시 경계값 실습을 시작한다.
- 30분에는 브라우저 조작을 끝내고 코드 구조로 넘어간다.
- 34분에는 도구 세부 설명을 중단하고 운영 흐름과 결론으로 이동한다.

## 발표 시작 전 준비

전날 Git Bash에서 실행한다.

```bash
./scripts/setup.sh
./scripts/test.sh
./scripts/generate-reports.sh
```

당일 Git Bash에서 실행한다.

```bash
./scripts/start.sh --require-reports
```

미리 열어 둘 화면:

1. Notion 첫 페이지
2. `http://127.0.0.1:4173`
3. IDE의 `frontend/`, `backend/`, `scripts/`
4. 필요하면 `http://127.0.0.1:8000/health`

브라우저의 두 리포트 카드가 모두 `actual`인지 확인한다. `missing`이나 `error`이면 발표를 시작하기 전에 `generate-reports.sh`와 검증기 출력을 확인한다.

---

# 상세 발표 스크립트

## 00:00-03:00 문제 제기

### 화면

다음 질문 하나만 크게 보여 준다.

> 모든 테스트가 통과하면, 그 테스트가 실제 오류를 잘 잡는다고 말할 수 있을까?

### 말할 내용

> AI로 코드와 테스트를 빠르게 만들 수 있게 됐습니다. 하지만 테스트 파일이 생겼고 모두 통과했다는 사실과, 그 테스트가 우리가 걱정하는 오류를 발견한다는 사실은 다릅니다.
>
> 오늘은 AdMarket의 네 정책을 실제 React와 FastAPI로 실행합니다. 그리고 production 코드를 일부러 작게 바꿨을 때 기존 Vitest와 pytest가 그 차이를 발견하는지 확인하겠습니다.
>
> 결론부터 말씀드리면 FE와 BE는 자기 코드와 테스트를 계속 소유합니다. 함께 관리할 것은 비즈니스 위험, API 계약, 그리고 살아남은 변이를 판단하는 기준입니다.

청중에게 짧게 묻는다.

> 공고 마감까지 1일 남은 경우와 이미 마감된 -1일을 테스트했다면, 정확히 마감 당일인 0일까지 검증됐다고 보시나요?

대답을 길게 받지 않는다.

> 잠시 뒤 0이라는 값 하나가 정상 구현과 잘못된 구현을 어떻게 나누는지 직접 보겠습니다.

## 03:00-06:00 Mutation Testing 설명

### 화면

```diff
- days_remaining >= 0
+ days_remaining > 0
```

### 말할 내용

> Mutation Testing은 테스트를 임의로 바꾸는 도구가 아닙니다. production 코드를 아주 작게 틀리게 바꾸고 원래 테스트를 다시 실행합니다.
>
> 테스트가 실패하면 변경된 동작을 발견했으므로 Killed입니다. 코드가 바뀌었는데도 테스트가 계속 통과하면 Survived입니다. 해당 코드가 실행되지 않았다면 FE에서는 NoCoverage, BE에서는 no_tests 같은 상태로 나타납니다.

| 상태 | 의미 | 다음 행동 |
|---|---|---|
| Killed | 테스트가 변경된 동작을 발견 | 해당 위험을 구분하는 근거가 있음 |
| Survived | 코드는 실행됐지만 차이를 놓침 | 입력·assertion·요구사항 검토 |
| NoCoverage / no_tests | 변이 코드와 연결된 테스트가 없음 | 범위와 테스트 연결 검토 |
| Timeout / suspicious | 안정적으로 판정되지 않음 | 테스트 결정성·성능 확인 |
| Ignored / skipped | 설정상 실행하지 않음 | 제외 이유 검토 |

> 점수는 선택한 변이 범위의 요약입니다. 100%여도 선택하지 않은 장애, API·DB·브라우저 통합 문제, 요구사항 자체의 오류까지 보장하지 않습니다.

## 06:00-10:00 최종 아키텍처

### 화면

```text
React :4173
  ├─ FE 정책 즉시 계산
  ├─ POST /api/policies/*
  │    └─ Vite proxy → FastAPI :8000
  ├─ FE/BE 일치 여부 표시
  └─ 정적 Mutation JSON 표시

Vitest → StrykerJS → stryker-admarket.json
pytest → Mutmut(WSL) → mutmut-admarket.json
```

### 말할 내용

> 이 화면은 정적 숫자만 보여 주는 슬라이드가 아닙니다. 입력을 바꾸면 프론트 정책이 브라우저에서 즉시 계산되고, 같은 입력이 FastAPI로 전송됩니다. 화면은 두 결과가 같은지, 다른지, 백엔드에 연결할 수 없는지를 구분합니다.
>
> 다만 Mutation 도구를 HTTP 요청마다 실행하지는 않습니다. Vitest와 pytest baseline을 먼저 확인한 뒤 StrykerJS와 Mutmut를 사전에 실행합니다. 화면은 그 실제 JSON을 정적 파일로 읽습니다.
>
> 프론트와 백엔드는 같은 규칙을 각자 책임 범위에서 검증하지만, 두 도구의 raw 점수를 합치거나 경쟁시키지 않습니다. 언어와 mutation operator, 분모가 다르기 때문입니다.

### 기술 스택 설명

| 계층 | 실행 코드 | 일반 테스트 | Mutation 도구 |
|---|---|---|---|
| FE | React의 정책 및 화면 상태 | Vitest | StrykerJS |
| BE | FastAPI 정책 API | pytest | Mutmut |
| 공동 계약 | 요청 payload와 boolean 응답 | FE·BE 각각 검증 | 기대 결과를 대조 |

## 10:00-12:00 화면 안내

브라우저로 전환하고 다음 순서로 가리킨다.

1. 네 정책 탭
2. 입력 control
3. FE 즉시 판정
4. BE API 판정
5. match / mismatch / unreachable 상태
6. StrykerJS와 Mutmut 리포트 카드
7. 원본/변이 diff와 테스트 근거

### 말할 내용

> 정책 입력은 실제 런타임 결과를 보여 줍니다. 리포트 카드는 사전에 생성한 테스트 품질 증거입니다. 현재 동작과 검증 결과를 한 화면에 두되 같은 데이터로 혼동하지 않겠습니다.

## 12:00-17:00 핵심 실습: 공고 마감 경계

### 조작

1. `공고 참여` 탭을 선택한다.
2. `1`, `-1`을 차례로 확인한다.
3. 정상식 `days_remaining >= 0`과 변이식 `> 0`을 보여 준다.
4. 청중에게 두 식을 구분하는 값을 묻는다.
5. `0`을 선택한다.

### 말할 내용

> 1일 남은 공고는 참여 가능하고 -1일이면 불가능합니다. 하지만 이 두 값에서는 `>= 0`과 `> 0`의 결과가 같습니다.
>
> 정확히 0일 때 정상 코드는 참여 가능이고 잘못된 코드는 참여 불가입니다. 테스트 수를 무작정 늘린 것이 아니라 두 구현을 구분하는 최소 경계를 찾은 것입니다.
>
> 화면의 FE와 BE가 모두 같은 결과를 반환하는지 확인하고, 실제 mutation 리포트에서 이 잘못이 Killed인지 확인합니다.

핵심 문장:

> 일반 테스트가 모두 통과하는 것과 중요한 경계를 구분하는 것은 다릅니다.

## 17:00-20:00 OR 결정표

### 조작

1. `회사 관리` 탭을 선택한다.
2. master와 admin이 모두 참인 경우를 확인한다.
3. 둘 다 거짓인 경우를 확인한다.
4. master만 참, admin만 참인 두 경우를 확인한다.

```diff
- is_master or is_admin
+ is_master and is_admin
```

### 말할 내용

> 규칙은 master 또는 admin이면 회사 관리가 가능하다는 것입니다. 둘 다 참인 행과 둘 다 거짓인 행만 보면 OR가 AND로 바뀌어도 차이를 놓칩니다.
>
> OR를 검증하려면 한 조건만 참인 두 행이 필요합니다.

| master | admin | 허용 |
|---|---|---|
| 참 | 참 | 참 |
| 참 | 거짓 | 참 |
| 거짓 | 참 | 참 |
| 거짓 | 거짓 | 거짓 |

## 20:00-23:00 AND 상태표

### 조작

1. `계약 확정` 탭을 선택한다.
2. 양쪽 모두 동의한 경우와 모두 미동의인 경우를 확인한다.
3. 요청자만 동의, 파트너만 동의한 두 경우를 확인한다.

```diff
- requester_agreed and partner_agreed
+ requester_agreed or partner_agreed
```

### 말할 내용

> 계약은 양쪽 모두 동의해야 확정됩니다. 둘 다 참이거나 둘 다 거짓인 경우만 보면 AND가 OR로 바뀐 위험을 놓칠 수 있습니다.
>
> AND에서는 한 상태만 준비된 두 실패 행이 핵심입니다.

| 요청자 동의 | 파트너 동의 | 확정 가능 |
|---|---|---|
| 참 | 참 | 참 |
| 참 | 거짓 | 거짓 |
| 거짓 | 참 | 거짓 |
| 거짓 | 거짓 | 거짓 |

## 23:00-26:00 입력 계약

### 조작

1. `예산 검증` 탭을 선택한다.
2. `0.01`, `0`, 음수, `NaN`, `Infinity`, `-Infinity`를 확인한다.
3. FE/BE 결과가 같은지 확인한다.

### 말할 내용

> 예산 계약은 0보다 큰 유한수입니다. 100,000원 같은 대표 정상값만으로는 정상 범위의 아래 경계를 충분히 설명하지 못합니다.
>
> 0.01은 valid이고 0과 음수는 invalid입니다. NaN과 양·음의 무한대도 invalid입니다. 브라우저에서 JSON 숫자로 표현할 수 없는 값은 명시적인 문자열 계약으로 전달합니다.
>
> Mutation Testing이 요구사항을 대신 만든 것은 아닙니다. 사람이 정한 입력 계약에서 테스트가 빠뜨린 분류를 구체적으로 드러냅니다.

## 26:00-30:00 리포트를 올바르게 읽는 법

### actual / missing / error

> `actual`은 생성된 JSON을 읽었다는 뜻입니다. `missing`은 파일이 없고 `error`는 파싱 또는 계약 검증에 실패했다는 뜻입니다. 화면은 이런 경우 예비 점수를 만들지 않습니다. 최종 발표와 품질 판단에는 actual만 사용합니다.

### 점수보다 먼저 볼 것

1. mutation 대상 production 파일
2. 실행한 일반 테스트 범위
3. Survived / NoCoverage / no_tests 존재 여부
4. 제외 또는 수용한 결과와 이유
5. 리포트 생성 시점과 현재 코드의 일치 여부

### 말할 내용

> StrykerJS와 Mutmut가 만든 mutant 수는 서로 다를 수 있습니다. 그 수를 합치거나 평균내지 않습니다. 각 도구가 선택한 범위에서 어떤 잘못이 남았는지 읽습니다.
>
> Survived가 나오면 무조건 테스트를 추가하지 않습니다. 의미 있는 요구사항 누락인지, 테스트 누락인지, 정상 코드와 결과가 같은 등가 변이인지, 현재 범위 밖인지 사람이 분류합니다.

## 30:00-34:00 코드와 테스트 소유권

### 화면

```text
frontend/
├─ src/                 React UI와 FE 정책
├─ tests/               Vitest
└─ public/reports/      브라우저용 JSON/HTML

backend/
├─ app/main.py          FastAPI entrypoint
├─ app/...              BE 정책
├─ tests/               pytest
└─ mutants/             Mutmut cache와 통계
```

### 말할 내용

> 프론트와 백엔드가 같은 테스트 파일을 공동 관리하는 구조가 아닙니다. FE는 화면 상태와 즉시 판정을 Vitest로 검증하고, BE는 최종 API 정책을 pytest로 검증합니다.
>
> 둘이 만나는 지점은 API payload와 응답의 의미입니다. 예를 들어 `days_remaining == 0`이 참여 가능이라는 기대 결과는 공유하지만 assertion과 실행 도구는 각 팀이 소유합니다.
>
> Vite 개발 서버는 `/api`를 FastAPI 8000번 포트로 proxy합니다. 리포트는 `/reports` 정적 경로로 읽습니다. API 결과와 Mutation 리포트는 서로 다른 수명주기를 갖습니다.

## 34:00-38:00 현업 운영안과 결론

### 개발 흐름

```text
위험 정의
  → 일반 테스트 baseline
  → AI 테스트 초안
  → 변경 모듈 Mutation
  → 미탐지 결과 분류
  → 사람 리뷰
  → PR 기록
```

1. 사람이 비즈니스 규칙과 기대 결과를 정의한다.
2. Vitest와 pytest baseline을 먼저 통과시킨다.
3. AI에게 경계값, OR/AND 조합, invalid input 후보를 요청한다.
4. 변경한 빠른 정책 모듈만 mutation 한다.
5. Survived와 미실행 결과를 분류한다.
6. 사람이 assertion과 요구사항을 최종 리뷰한다.
7. PR에 범위와 판단을 기록한다.

### AI에게 줄 요청 예시

```text
현재 함수의 기대 동작을 변경하지 마라.
정상 구현과 잘못된 구현을 구분할 수 있는 경계값,
OR/AND 조건 조합, 유효하지 않은 입력을 표로 먼저 제안하라.
각 테스트가 어떤 잘못을 탐지하는지 설명하라.
확정되지 않은 요구사항은 assertion으로 가정하지 말고 질문으로 분리하라.
```

### PR 기록 예시

```text
Business rule
- 마감 당일(days_remaining == 0)에도 참여 가능

Mutation scope
- FE: 변경 정책 + 관련 Vitest / StrykerJS
- BE: 변경 정책 + 관련 pytest / Mutmut

Result and decision
- Survived: 없음
- NoCoverage/no_tests: 없음
- Accepted or skipped: 없음
- Report source: actual
```

### 한계

Mutation Testing으로 확인하는 것:

- 선택한 작은 코드 변경을 현재 테스트가 발견하는가?
- 어떤 경계, 조건 조합, 입력 계약이 빠졌는가?
- AI가 만든 테스트가 적어도 선택한 fault를 구분하는가?

이것만으로 확인하지 못하는 것:

- 선택하지 않은 모든 실제 장애
- DB·네트워크·브라우저 통합 동작 전체
- 요구사항 자체가 올바른지 여부
- 모든 survivor의 자동 분류

### 최종 문장

> 품질의 기준은 테스트를 몇 개 만들었는가가 아니라, 우리가 걱정하는 잘못을 그 테스트가 실제로 구분하는가입니다. 테스트와 도구는 각 팀이 관리하고, 비즈니스 위험과 판단 기준은 함께 관리하겠습니다.

---

# 발표 운영 메모

## 발표 중 실행하지 않을 것

- `scripts/setup.sh`
- `scripts/generate-reports.sh`
- `npm ci` 또는 `uv sync`
- WSL 환경 최초 생성
- 전체 Mutation 재실행
- AI에게 즉석에서 테스트를 만들게 하고 기다리는 작업

이 작업은 네트워크, 캐시, 실행 시간의 영향을 받는다. 발표에서는 미리 검증한 actual 리포트를 사용한다.

## 라이브로 해도 되는 것

- 네 정책의 입력과 toggle 조작
- FE/BE match 상태 확인
- `/health` 확인
- IDE에서 production·test 파일 대조
- 미리 실행해 둔 일반 테스트 결과 표시

## 5분 이상 늦을 때 축약 순서

1. 외부 연구 수치를 한 문장으로 줄인다.
2. OR·AND·입력 계약은 표와 결과만 40초씩 보여 준다.
3. 디렉터리 트리 설명을 생략한다.
4. 명령어 세부 설명을 생략한다.
5. 질문 시간을 사용하지 않는다.

다음 내용은 생략하지 않는다.

- 마감 당일 `0` 경계 실습
- FE/BE 실제 API 일치 확인
- actual과 missing/error의 차이
- 팀 간 score를 비교하지 않는다는 설명
- 최종 결론

## 브라우저 장애 시

1. `http://127.0.0.1:8000/health`를 확인한다.
2. 브라우저 새로고침은 한 번만 한다.
3. 해결되지 않으면 준비한 경계값 화면 캡처를 보여 준다.
4. 네 정책의 결정표와 actual 리포트 캡처로 설명한다.
5. 현장에서 서버를 고치느라 발표 시간을 쓰지 않는다.

## 리포트 장애 시

1. 카드가 `actual`인지 확인한다.
2. `missing` 또는 `error`이면 점수를 해석하지 않는다.
3. 준비한 `verify_reports.py` 성공 출력과 actual 화면 캡처를 사용한다.
4. 발표 후 리포트 생성 시점과 파일 경로를 점검한다.

---

# 예상 질문과 답변

## 일반 테스트와 무엇이 다른가요?

일반 테스트는 원래 코드가 기대 결과를 내는지 확인한다. Mutation Testing은 작은 잘못을 넣었을 때 같은 테스트가 그 차이를 발견하는지 확인해 테스트 자체의 판별력을 평가한다.

## 코드 커버리지와 무엇이 다른가요?

커버리지는 코드가 실행됐는지 보여 준다. Mutation Testing은 실행된 코드의 동작이 바뀌었을 때 assertion이 차이를 발견하는지 확인한다. 실행됐지만 차이를 놓치면 Survived다.

## FE와 BE가 같은 규칙을 중복 구현하나요?

이 데모는 두 계층의 판정과 API 계약을 한 화면에서 비교하도록 같은 정책을 의도적으로 표현한다. 실제 서비스에서는 최종 판정의 소유 계층을 명확히 하고, 다른 계층은 사용자 상태와 API 응답 처리를 자기 책임 범위에서 테스트한다.

## 두 도구의 점수를 비교해도 되나요?

안 된다. 언어, mutation operator, 대상 범위, 분모가 다르다. 각 도구 안에서 미탐지 결과가 무엇인지 읽고 FE/BE의 API 기대 결과가 같은지 확인한다.

## Mutation score 100%면 테스트가 완벽한가요?

아니다. 선택하고 실행한 변이를 모두 탐지했다는 뜻이다. 선택하지 않은 실제 장애와 통합 문제를 보장하지 않는다.

## Survived면 무조건 테스트를 추가하나요?

아니다. 테스트 누락, 요구사항 질문, 등가 변이, 현재 범위 밖으로 분류한다. 보강하거나 수용할 때 이유를 기록한다.

## 모든 PR에서 전체 저장소를 실행하나요?

아니다. 먼저 변경한 빠르고 결정적인 정책 코드와 관련 unit test를 대상으로 한다. 넓은 범위는 별도 주기나 비동기 작업으로 운영할 수 있다.

## 왜 Mutmut는 WSL에서 실행하나요?

현재 Mutmut 실행은 프로세스 fork가 가능한 Linux 환경을 전제로 한다. 이 저장소는 Windows 개발자가 Git Bash 명령 하나로 WSL Ubuntu의 캐시된 가상환경을 사용하도록 구성한다.

## 리포트가 missing 또는 error면 어떻게 하나요?

화면은 임의의 예비 점수를 만들지 않는다. 품질 판단을 중단하고 `generate-reports.sh`와 검증기를 다시 실행한 뒤 actual 상태를 확인한다.

## AI는 정확히 어디에 사용하나요?

사람이 규칙을 정의한 뒤 AI가 경계값, 조건 조합, invalid input 후보와 테스트 초안을 만든다. Mutation Testing으로 초안의 판별력을 확인하고 assertion과 survivor의 최종 판단은 사람이 한다.

---

# 당일 3분 점검

```bash
./scripts/test.sh
uv run --project backend python scripts/verify_reports.py
./scripts/start.sh --require-reports
```

브라우저에서 확인한다.

- FastAPI 상태가 정상인가?
- 네 정책에서 FE와 BE가 match인가?
- StrykerJS 카드가 actual인가?
- Mutmut 카드가 actual인가?
- 마감 당일 0이 참여 가능인가?
- master만 참이어도 회사 관리가 허용되는가?
- 한쪽만 동의하면 계약 확정이 거부되는가?
- 0.01은 정상이고 0·NaN·Infinity는 잘못된 예산인가?
- 알림 차단, 충전, 화면 배율, 브라우저 확대 비율을 확인했는가?

# 관련 문서

- 프로젝트 실행과 구조: [README.md](./README.md)
- 개발자 협업 흐름: [docs/company-workflows.md](./docs/company-workflows.md)
- Mutation 및 리포트 계약: [docs/testing/mutation-stages.md](./docs/testing/mutation-stages.md)
- 백엔드 도구 운영 결정: [docs/testing/python-mutator-decision.md](./docs/testing/python-mutator-decision.md)
- 외부 근거와 표현 기준: [docs/research-evidence.md](./docs/research-evidence.md)
