# AdMarket Mutation Testing 20분 전체 발표 대본

이 문서는 발표자가 처음부터 끝까지 그대로 읽으면서 화면을 조작할 수 있는 완성형 발표 원고다.

- 발표 시간: 본 발표 약 20분, 질의응답 별도
- 발표 화면: http://127.0.0.1:4173
- 발표 환경: Windows Git Bash
- 구현 범위: React·FastAPI 런타임, Vitest·StrykerJS, pytest·Mutmut, 실제 JSON 리포트 UI
- 제외 범위: Cosmic Ray, AI 자동 수정, MCP 서버
- AI와 MCP: 마지막 향후 확장 방법론에서만 설명

## 문서 읽는 방법

각 슬라이드는 다음 네 부분으로 구성한다.

- 화면: 청중에게 보여 줄 화면이나 자료
- 행동: 발표자가 클릭하거나 확인할 내용
- 발표 원고: 그대로 읽을 수 있는 문장
- 전환 멘트: 다음 슬라이드로 자연스럽게 넘어가는 문장

발표 중 시간이 부족하면 각 슬라이드의 핵심 문장만 읽고, 예상 질문은 질의응답에서 사용한다.

발표 화면의 세 번째 장에는 ArjanCodes의 Software Testing Theory 영상 중 Mutation Testing을 설명하는 08:53-12:03 구간을 넣었다. 영상의 수동 영문 자막을 기반으로 YouTube 한글 자동 번역을 사용할 수 있다.

---

## 발표 결과 스냅샷

| 구분 | 정상 테스트 | Mutation 결과 | 정확한 의미 |
|---|---:|---:|---|
| 프론트엔드 품질 실행 | Vitest 26 passed | 21 Killed / 0 Survived | 지정한 JavaScript 정책 파일의 21개 변이를 모두 탐지 |
| 백엔드 전체 baseline | pytest 38 passed | - | FastAPI를 포함한 정상 백엔드 테스트 통과 |
| 백엔드 Mutation 선택 범위 | 정책 unit 사례 18개 | 9 Killed / 0 Survived | 지정한 Python 정책 파일의 9개 변이를 모두 탐지 |
| 프론트엔드 weak 실습 | 대표 테스트 8개 | 18 Killed / 3 Survived | 같은 production 코드에 일부 테스트만 적용하면 세 오류를 놓침 |

주의할 점:

- StrykerJS의 21개와 Mutmut의 9개는 언어·변이 연산자·탐색 범위가 다르므로 비교하거나 합산하지 않는다.
- 100%는 지정한 범위에서 생성된 변이를 모두 탐지했다는 뜻이지, 제품 전체에 버그가 없다는 뜻이 아니다.
- weak 결과는 실제 Stryker 실행이지만 의도적으로 테스트를 제한한 교육용 결과이므로 품질 게이트와 합산하지 않는다.

---

## 20분 시간표

| 시간 | 슬라이드 | 핵심 |
|---:|---|---|
| 00:00-01:15 | 1. 발표 목표 | 테스트 통과와 결함 판별력 구분 |
| 01:15-02:45 | 2. Mutation Testing 원리 | Mutant, Killed, Survived |
| 02:45-04:15 | 3. 프로젝트 실행 구조 | 런타임과 리포트 생성 경로 분리 |
| 04:15-05:15 | 4. 정상 테스트 baseline | Mutation 이전 선행 조건 |
| 05:15-09:15 | 5. 네 가지 정책 라이브 데모 | 경계값·OR·AND·입력 계약 |
| 09:15-11:45 | 6. 실제 Survived 문제 사례 | weak 18 Killed / 3 Survived |
| 11:45-13:45 | 7. 테스트 보강 후 품질 게이트 | FE 21/21, BE 9/9 |
| 13:45-15:15 | 8. 도구 실행 방식과 효율성 | 관련 테스트 선택과 실행 범위 |
| 15:15-16:45 | 9. 개발 및 발표 실행 절차 | 루트 스크립트 네 개 |
| 16:45-17:45 | 10. 결과 해석과 한계 | 점수보다 범위와 미탐지 결과 |
| 17:45-18:45 | 11. 향후 AI 접목 방법론 | Rule·Harness·선택적 MCP |
| 18:45-20:00 | 12. 결론 | 전체 메시지 정리 |

---

# 전체 발표 원고

## 슬라이드 1. 테스트 통과만으로 충분한가

### 화면

발표 UI 상단 Hero 영역을 보여 준다.

~~~text
테스트 통과를 넘어,
잘못된 구현을 거부하는지 확인합니다.
~~~

### 행동

1. 브라우저 주소가 http://127.0.0.1:4173인지 확인한다.
2. 우측 상단 API 상태가 healthy인지 확인한다.
3. 아직 정책 입력은 조작하지 않는다.

### 발표 원고

> 안녕하세요. 오늘 발표할 주제는 AdMarket 정책을 이용한 Mutation Testing입니다.
>
> 일반 테스트는 현재 구현이 우리가 적은 예상 결과를 반환하는지 확인합니다. 하지만 테스트가 모두 통과했다는 사실만으로는, 코드가 조금 잘못됐을 때 그 테스트가 실제로 실패하는지 알 수 없습니다.
>
> 예를 들어 마감 전에 입찰할 수 있다는 정상 사례만 검사하면, 입찰 함수가 무조건 참을 반환해도 테스트가 통과할 수 있습니다.
>
> 그래서 오늘은 테스트 개수나 단순 커버리지보다 한 단계 더 들어가겠습니다. AdMarket의 중요한 규칙을 의도적으로 조금씩 틀리게 바꿨을 때, 기존 테스트가 그 잘못을 실제로 구분하는지 확인하겠습니다.
>
> 오늘 보실 핵심은 한 문장입니다. 품질의 기준은 테스트를 몇 개 만들었는가가 아니라, 우리가 걱정하는 잘못을 테스트가 실제로 거부하는가입니다.

### 전환 멘트

> 먼저 일반 테스트와 Mutation Testing이 서로 어떤 질문을 하는지 구분하겠습니다.

---

## 슬라이드 2. Mutation Testing이 하는 일

### 화면

~~~diff
- return daysRemaining >= 0;
+ return daysRemaining > 0;
~~~

~~~text
정상 코드에서 테스트 통과
        ↓
도구가 production 코드를 임시로 변이
        ↓
테스트 실패 → Killed
테스트 통과 → Survived
~~~

### 발표 원고

> Mutation Testing 도구는 테스트 코드가 아니라 production 코드를 임시로 조금씩 바꿉니다. 비교 연산자를 바꾸거나, 논리 연산자를 바꾸거나, 반환값을 참이나 거짓으로 바꿉니다. 이렇게 만들어진 잘못된 코드 하나를 mutant라고 합니다.
>
> 예를 들어 마감 당일까지 입찰할 수 있다는 규칙이 0 이상인데, 도구가 이를 0 초과로 바꿀 수 있습니다. 그리고 같은 테스트를 다시 실행합니다.
>
> 테스트가 실패하면 잘못된 동작을 탐지했으므로 Killed입니다. 반대로 코드가 잘못됐는데도 테스트가 계속 통과하면 Survived입니다.
>
> Killed는 테스트가 해당 변경을 탐지했다는 뜻이고, Survived는 테스트나 요구사항을 다시 검토해야 할 후보입니다. Survived가 발견됐다고 바로 production 버그로 확정하는 것은 아닙니다.
>
> 이 작업은 무작위 입력을 넣는 fuzzing도 아니고, 원본 production 파일을 영구적으로 망가뜨리는 작업도 아닙니다. 작은 오류를 통제된 방식으로 주입해 테스트의 판별력을 검사하는 작업입니다.

### 전환 멘트

> 이 개념을 프론트엔드와 백엔드가 함께 있는 현재 프로젝트에 어떻게 구성했는지 보겠습니다.

---

## 슬라이드 3. 현재 프로젝트의 실행 구조

### 화면

~~~text
사용자 입력
   ↓
React :4173 ── POST /api/policies/* ── FastAPI :8000
   │                                      │
JavaScript 정상 정책                  Python 정상 정책
   │                                      │
Vitest + StrykerJS                   pytest + Mutmut
   │                                      │
Stryker JSON                         Mutmut JSON
   └──────────── React 발표 UI가 로드 ────────────┘
~~~

### 발표 원고

> 현재 프로젝트는 React 프론트엔드와 FastAPI 백엔드로 구성되어 있습니다.
>
> 사용자가 화면에서 정책 입력을 변경하면 React가 JavaScript 정책을 즉시 계산하고, 같은 입력을 FastAPI에도 보냅니다. 화면의 Frontend와 Backend 결과 일치는 두 정상 구현의 API 계약이 일치하는지 확인하는 것입니다.
>
> 테스트와 Mutation 도구는 계층별로 분리했습니다. 프론트엔드는 Vitest와 StrykerJS를 사용하고, 백엔드는 pytest와 Mutmut를 사용합니다.
>
> Mutation 도구는 화면을 클릭할 때마다 실행되지 않습니다. 발표 전에 스크립트로 실제 리포트를 생성하고, React 화면이 생성된 JSON을 읽어 보여 줍니다.
>
> 여기서 반드시 구분할 것이 있습니다. 화면 중간의 대표 mutant 비교는 입력이 결함을 구분하는 원리를 설명하는 교육용 시뮬레이션입니다. 실제 Killed와 Survived 판정은 화면 아래에 있는 StrykerJS와 Mutmut JSON 리포트에서만 확인합니다.

### 핵심 파일

~~~text
frontend/src/domain/admarketPolicy.js
backend/app/core/admarket_policy.py
frontend/tests/admarketPolicy.test.js
frontend/tests/representativeMutants.test.js
backend/tests/unit/test_admarket_policy.py
frontend/stryker.config.mjs
frontend/stryker.weak.config.mjs
backend/pyproject.toml
~~~

### 전환 멘트

> Mutation 결과를 보기 전에 먼저 정상 코드가 정상 테스트를 통과하는지 확인해야 합니다.

---

## 슬라이드 4. 정상 테스트 baseline

### 화면

~~~text
Frontend  Vitest  26 passed
Backend   pytest  38 passed
ESLint · Vite build · Ruff passed
~~~

### 발표 명령

발표 중 다시 실행하지 않고, 사전 실행 결과를 설명한다.

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/test.sh
~~~

### 발표 원고

> Mutation 결과를 해석하기 전에 정상 코드부터 통과해야 합니다.
>
> 프로젝트 루트의 test.sh는 프론트엔드 Vitest, ESLint, production build와 백엔드 pytest, Ruff를 차례로 실행합니다.
>
> 현재 결과는 프론트엔드 테스트 26개와 백엔드 테스트 38개가 모두 통과합니다.
>
> 정상 코드부터 실패한다면 mutant 때문에 실패한 것인지 기존 코드나 환경 문제 때문인지 분리할 수 없습니다. 그래서 baseline 실패 상태에서는 Mutation score를 해석하지 않는 것이 원칙입니다.
>
> 하지만 baseline이 모두 초록색이라는 사실만으로 테스트가 충분하다고 결론 내리지는 않습니다. 이제 같은 입력이 정상 구현과 잘못된 구현을 실제로 구분하는지 보겠습니다.

### 전환 멘트

> 화면에서 네 가지 정책을 차례로 확인하겠습니다.

---

## 슬라이드 5. 네 가지 정책 라이브 데모

### 화면

RUNTIME POLICY CONTRACT와 REPRESENTATIVE MUTANT PROBE 영역을 사용한다.

### 공통 시작 원고

> 지금부터 네 가지 정책을 보겠습니다.
>
> 오른쪽의 Frontend와 Backend 비교는 정상 구현끼리의 계약 확인입니다. 아래 대표 mutant 비교는 같은 입력으로 정상 코드와 대표적인 잘못된 코드가 구분되는지를 보여 주는 교육용 시뮬레이션입니다.
>
> 이 영역에서는 아직 Killed나 Survived라고 말하지 않겠습니다. 실제 판정은 뒤에서 도구 리포트로 확인하겠습니다.

### 5-1. 입찰 마감 경계

#### 행동

1. 입찰 참여 탭을 선택한다.
2. 결함을 구분하지 못하는 사례의 마감 1일 전 버튼을 누른다.
3. 결함을 구분하는 사례의 마감 당일 버튼을 누른다.

#### 발표 원고

> 첫 번째는 입찰 마감 경계입니다. 정상 규칙은 마감 당일까지 입찰을 허용하므로 daysRemaining이 0 이상인지 확인합니다.
>
> 먼저 마감 1일 전을 적용하겠습니다. 정상 구현과 0 초과로 잘못 바뀐 대표 mutant가 모두 참입니다. 이 입력 하나만 테스트하면 정상 코드도 통과하고 잘못된 코드도 통과합니다.
>
> 이번에는 마감 당일인 0을 적용하겠습니다. 정상 구현은 마감 당일까지 허용하므로 참이고, 0 초과로 바뀐 mutant는 거짓입니다.
>
> 즉 1이라는 정상값만으로는 두 구현을 구분하지 못하지만, 0이라는 경계값은 두 구현의 차이를 드러냅니다.
>
> 오른쪽에서 정상 Frontend와 정상 Backend가 모두 참으로 일치하는 것도 확인할 수 있습니다. 이 일치는 API 계약 결과이고 Mutation 판정은 아닙니다.

### 5-2. 회사 관리 권한

#### 행동

1. 권한 OR 탭을 선택한다.
2. 두 역할 모두 보유 사례를 잠깐 보여 준다.
3. Master 역할만 보유 사례를 적용한다.

#### 발표 원고

> 두 번째는 회사 관리 권한입니다. Master 또는 Admin 중 하나만 있어도 허용하는 OR 규칙입니다.
>
> 두 역할을 모두 가진 입력에서는 정상 OR와 잘못된 AND가 모두 참이므로 차이가 보이지 않습니다.
>
> Master만 참이고 Admin은 거짓인 입력을 적용하면 정상 OR는 참이지만 잘못된 AND는 거짓이 됩니다.
>
> 논리 조건은 참인 사례 하나만 보는 것이 아니라, 역할 없음, Master만 있음, Admin만 있음, 둘 다 있음의 결정표로 확인해야 합니다.

### 5-3. 계약 확정 상태

#### 행동

1. 동의 AND 탭을 선택한다.
2. 양쪽 모두 미동의 사례를 잠깐 보여 준다.
3. 요청자만 동의 사례를 적용한다.

#### 발표 원고

> 세 번째는 계약 확정입니다. 요청자와 파트너가 모두 동의해야 하므로 AND 규칙입니다.
>
> 양쪽 모두 동의하지 않은 입력에서는 정상 AND와 잘못된 OR가 모두 거짓입니다.
>
> 요청자만 동의한 상태를 적용하면 정상 AND는 거짓이지만 잘못된 OR는 참이 됩니다. 이 입력이 한쪽 동의만으로 계약이 확정되는 오류를 구분합니다.

### 5-4. 예산 입력 계약

#### 행동

1. 유한 양수 탭을 선택한다.
2. 정상 최소 양수 0.01을 적용한다.
3. 허용되지 않는 0원을 적용한다.

#### 발표 원고

> 네 번째는 예산 입력 계약입니다. 예산은 0보다 큰 유한수만 허용합니다.
>
> 먼저 0.01을 넣으면 정상 구현과 대표 mutant 모두 정상 예산이라고 판단합니다. 이 입력만으로는 검증 로직이 약해진 오류를 구분하지 못합니다.
>
> 이번에는 0원을 넣겠습니다. 정상 구현은 invalid가 참이어야 하지만, 잘못된 mutant는 거짓을 반환합니다.
>
> 숫자 검증에서는 일반적인 양수 하나만 확인하는 것이 아니라 0, 음수, NaN, Infinity처럼 계약을 깨는 입력까지 확인해야 합니다.

### 데모 정리 원고

> 네 사례의 공통점은 테스트를 무작정 많이 추가하는 것이 아닙니다. 정상 구현과 잘못된 구현의 결과가 달라지는 최소 입력을 찾는 것입니다.
>
> 경계값, OR 결정표, AND 상태표, 입력 계약이라는 네 가지 패턴은 다른 업무 정책에도 그대로 적용할 수 있습니다.

### 전환 멘트

> 그렇다면 실제 테스트에서 중요한 입력이 빠지면 Stryker가 어떤 결과를 내는지 확인하겠습니다.

---

## 슬라이드 6. 실제 Survived 문제 사례

### 화면

Mutation Evidence 영역의 아래쪽 INTENTIONAL WEAK SUITE로 이동한다.

~~~text
동일한 production 파일
동일한 21개 mutant
대표 테스트 8개만 선택

18 Killed
3 Survived
~~~

### 행동

1. 문제 사례 제목의 별도 실제 실행·QUALITY GATE 제외 표시를 가리킨다.
2. 세 누락 테스트와 실제 replacement를 차례로 보여 준다.
3. StrykerJS Weak Suite 카드의 18 Killed / 3 Survived를 확인한다.

### 발표 원고

> 이 영역은 앞의 시뮬레이션이 아니라 Stryker를 실제로 별도 실행한 결과입니다.
>
> production 정책 파일과 21개의 mutant는 품질 실행과 동일하지만, 테스트를 대표 사례 8개로 제한했습니다. 정상 코드는 이 8개 테스트를 모두 통과합니다. 하지만 Mutation Testing 결과는 18 Killed, 3 Survived입니다.
>
> 첫 번째 survivor는 입찰 함수가 항상 참을 반환하는 변이입니다. 대표 테스트에 마감 후인 마이너스 1이면 거짓이라는 거부 사례가 없어서 살아남았습니다.
>
> 두 번째는 회사 관리 함수가 항상 참을 반환하는 변이입니다. Master와 Admin이 모두 없는 사용자를 거부하는 사례가 빠져 있어서 살아남았습니다.
>
> 세 번째는 계약 확정 함수가 항상 거짓을 반환하는 변이입니다. 양측이 모두 동의하면 참이어야 한다는 정상 성공 사례가 빠져 있어서 살아남았습니다.
>
> 여기서 앞의 대표 시뮬레이션과 실제 survivor를 섞어 말하면 안 됩니다. 앞의 비교 연산자와 논리 연산자 사례는 입력 판별 원리를 설명하는 시뮬레이션입니다. 지금 보고 있는 참, 참, 거짓의 상수 반환 세 건은 Stryker 리포트에 기록된 실제 survivor입니다.
>
> 이 weak 실행은 테스트가 부족한 상태를 보여 주기 위한 교육용 결과입니다. 실제 실행이지만 품질 게이트 점수와 합산하지 않습니다.

### 전환 멘트

> 이제 빠져 있던 거부와 성공 분기를 전체 정책 테스트에 반영하면 결과가 어떻게 바뀌는지 보겠습니다.

---

## 슬라이드 7. 테스트 보강 후 품질 게이트

### 화면

Mutation Evidence 영역 위쪽의 실제 품질 카드 두 개를 보여 준다.

~~~text
StrykerJS + Vitest   21/21 Killed
Mutmut + pytest       9/9 Killed
~~~

### 발표 원고

> 전체 프론트엔드 정책 테스트에는 weak 실행에서 빠졌던 분기가 들어 있습니다.
>
> 입찰은 마감 후 마이너스 1이면 거짓, 회사 관리는 두 역할이 모두 없으면 거짓, 계약은 양측이 모두 동의하면 참을 검증합니다.
>
> OR와 AND 조건은 가능한 상태 조합을 결정표로 확인하고, 예산은 정상 양수뿐 아니라 0, 음수, NaN, Infinity를 확인합니다.
>
> 이 테스트를 포함한 프론트엔드 26개 테스트에서는 Stryker가 만든 21개 변이가 모두 Killed됐습니다.
>
> 백엔드는 전체 pytest baseline 38개가 통과합니다. Mutmut 실행은 그중 정책 unit 테스트 파일의 18개 사례와 Python 정책 파일 하나로 범위를 좁혔고, 생성된 9개 변이가 모두 Killed됐습니다.
>
> 여기서 프론트엔드의 21과 백엔드의 9를 더하거나 두 도구의 우열을 비교하면 안 됩니다. 언어, mutation operator, 대상 파일과 테스트 선택 방식이 다르기 때문입니다.
>
> 또한 100%는 제품 전체에 버그가 없다는 뜻이 아닙니다. 각 도구가 지정한 production 범위에서 생성한 변이를 현재 테스트가 모두 탐지했다는 뜻입니다.

### 전환 멘트

> Mutation Testing은 테스트를 여러 번 실행하므로 비용이 생깁니다. 현재 프로젝트가 그 비용을 어떻게 제한했는지 설명하겠습니다.

---

## 슬라이드 8. StrykerJS와 Mutmut의 실행 방식 및 효율성

### 화면

~~~text
StrykerJS
admarketPolicy.js만 변이
→ 정상 dry run
→ mutant와 관련된 Vitest 선택
→ worker 2개로 실행
→ JSON·HTML 생성

Mutmut
admarket_policy.py만 변이
→ WSL에서 pytest baseline
→ 관련 정책 테스트 선택
→ mutant 실행
→ 결과·캐시·통계 JSON 생성
~~~

### 발표 원고

> Mutation Testing의 단순 비용은 mutant 수에 mutant마다 실행하는 테스트 수를 곱한 값에 가깝습니다. 그래서 실행 범위가 중요합니다.
>
> 현재 StrykerJS는 JavaScript 정책 파일 하나만 변이합니다. 먼저 dry run으로 정상 테스트와 테스트별 실행 위치를 확인하고, 각 mutant를 덮는 관련 Vitest만 선택해 worker 두 개로 실행합니다.
>
> 단순하게 21개 mutant마다 26개 테스트를 모두 실행하면 546개의 mutant와 test 관계가 생깁니다. 현재 리포트에서 실제 관련 테스트 관계는 136개로, 약 75.1% 적습니다.
>
> 다만 이것을 전체 실행 시간이 75% 줄었다고 말하면 안 됩니다. 코드 계측, dry run, worker 시작, 모듈 로딩, 리포트 생성 비용이 별도로 있기 때문입니다.
>
> Mutmut도 Python 정책 파일과 정책 unit 테스트로 범위를 제한합니다. Windows에서는 프로세스 fork가 가능한 환경이 필요하므로 Git Bash wrapper가 WSL에서 실행합니다. 개발 반복 속도를 위해 mutants 캐시도 유지합니다.
>
> 현재 발표 스크립트는 리포트 구조와 상태를 검증하지만 source와 test hash를 이용해 freshness까지 증명하지는 않습니다. 실제 CI로 확대한다면 개발 중 캐시 실행과 release용 fresh 전체 실행을 분리하는 것이 다음 보완점입니다.

### 전환 멘트

> 사용자가 이 내부 명령을 전부 기억할 필요는 없습니다. 프로젝트 루트의 네 스크립트로 실행 절차를 통일했습니다.

---

## 슬라이드 9. 개발 및 발표 실행 절차

### 화면

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo

./scripts/setup.sh
./scripts/test.sh
./scripts/generate-reports.sh
./scripts/start.sh --require-reports
~~~

### 발표 원고

> 사용자는 Git Bash에서 프로젝트 루트의 네 스크립트만 기억하면 됩니다.
>
> setup.sh는 최초 실행이나 의존성 변경 후 프론트엔드, 백엔드, WSL Mutmut 환경을 준비합니다.
>
> test.sh는 정상 코드의 baseline, lint와 build를 검사합니다.
>
> generate-reports.sh는 StrykerJS 품질 실행, weak 실행, Mutmut 실행, 리포트 복사와 검증을 수행합니다.
>
> 마지막으로 start.sh의 require-reports 옵션은 필요한 실제 리포트가 존재하고 내용 검증을 통과한 경우에만 FastAPI와 React 발표 화면을 시작합니다.
>
> 프로젝트 루트에는 package.json이 없으므로 루트에서 npm test를 실행하면 ENOENT가 발생합니다. frontend로 이동했더라도 의존성이 준비되지 않았다면 vitest를 찾을 수 없습니다.
>
> 또한 발표 UI가 실행 중인 상태에서 clean install을 시도하면 Windows가 esbuild 실행 파일을 사용 중이어서 EPERM이 발생할 수 있습니다. 이때는 실행 중인 서버를 Ctrl+C로 종료하고 setup.sh부터 다시 실행하면 됩니다.

### 전환 멘트

> 실행이 성공해도 점수 하나만 보고 승인하는 것이 아니라, 리포트 출처와 남은 상태를 함께 해석해야 합니다.

---

## 슬라이드 10. 결과를 올바르게 읽는 법

### 화면

~~~text
actual  → 실제 품질 판단 가능
lab     → 의도적으로 제한한 교육 실행
missing → 결과 판단 불가
error   → 결과 판단 불가
~~~

~~~text
Survived 또는 NoCoverage
→ 실제 테스트 누락인가?
→ 요구사항이 불명확한가?
→ 원본과 의미가 같은 동치 mutant인가?
→ 현재 검증 범위 밖인가?
→ runner·환경 문제인가?
~~~

### 발표 원고

> 화면은 리포트의 출처 상태도 구분합니다. actual은 품질 게이트에 사용하는 실제 결과이고, lab은 의도적으로 테스트를 제한한 weak 실행입니다. missing이나 error라면 그 점수를 품질 증거로 사용하지 않습니다.
>
> Survived가 나오면 무조건 테스트를 추가하지 않습니다. 먼저 원본과 mutant의 관찰 가능한 동작이 달라지는지 확인합니다.
>
> 그다음 실제 테스트 누락인지, 요구사항 질문인지, 원본과 결과가 같은 동치 mutant인지, 현재 범위 밖인지, 실행 환경 문제인지 분류합니다.
>
> 의미 있는 요구사항이 빠졌다면 경계값이나 상태 조합 테스트를 추가하고, 정상 baseline과 해당 mutant, 마지막 전체 품질 게이트를 다시 실행합니다.
>
> 따라서 Mutation Testing은 점수 경쟁 도구가 아니라 테스트 리뷰에서 확인할 문제를 구체적으로 만들어 주는 도구로 사용하는 것이 적절합니다.

### 전환 멘트

> 마지막으로 이 흐름을 나중에 AI와 연결한다면 어디까지 확장할 수 있는지만 방법론으로 말씀드리겠습니다.

---

## 슬라이드 11. 향후 AI 접목 방법론

### 화면

반드시 제목에 향후 방법론·현재 미구현이라고 표시한다.

~~~text
[현재 구현 범위 아님]

Mutation 리포트
      ↓
AI가 Survived 원인과 테스트 후보 제안
      ↓
사람이 요구사항과 변경 내용 검토
      ↓
기존 하네스로 재실행
      ↓
CI가 최종 판정
~~~

~~~text
Rule
AI의 작업 절차와 금지사항

Harness
테스트·Mutation 실행과 최종 판정

MCP
여러 AI나 저장소가 같은 하네스를 사용할 때 선택적으로 도입
~~~

### 발표 원고

> 이번 구현 범위에는 AI 자동 수정이나 MCP 서버를 포함하지 않았습니다. 범위가 커지고 Mutation Testing 자체의 목적이 흐려질 수 있기 때문입니다.
>
> 향후에는 AI가 Survived 리포트와 관련 코드, 기존 테스트를 읽고 테스트 누락인지 요구사항 질문인지 분류한 뒤 경계값과 테스트 코드 후보를 제안하도록 확장할 수 있습니다.
>
> 다만 production 코드 변경이나 최종 품질 판정을 AI에 맡기지는 않습니다. 사람이 제안을 승인한 후 현재의 test.sh, generate-reports.sh, verify_reports.py로 다시 검증해야 합니다.
>
> Rule은 AI가 따라야 할 절차와 금지사항이고, Harness는 실제 실행과 합격 판정을 강제하는 장치입니다.
>
> MCP는 Mutation 도구 자체가 아닙니다. 여러 IDE나 AI 클라이언트, 여러 저장소가 동일한 하네스를 공통으로 호출해야 할 때 선택적으로 추가하는 표준 인터페이스입니다. 현재 한 저장소의 발표 범위에서는 기존 스크립트와 룰이면 충분합니다.

### 전환 멘트

> 정리하면 이 프로젝트가 전달하려는 결론은 세 가지입니다.

---

## 슬라이드 12. 결론

### 화면

~~~text
1. 정상 테스트 통과는 출발점이다.
2. Survived는 테스트가 놓친 판단을 보여 준다.
3. 최종 품질 판정은 반복 가능한 하네스가 담당한다.
~~~

### 마무리 원고

> 오늘 확인한 첫 번째 결론은 정상 테스트 통과가 품질 검증의 끝이 아니라 출발점이라는 것입니다.
>
> 두 번째는 Mutation Testing을 통해 테스트가 어떤 비즈니스 오류를 놓치는지 구체적으로 확인할 수 있다는 것입니다. 대표 테스트만 적용한 실제 weak 실행에서는 세 개가 Survived했고, 필요한 거부와 성공 분기를 포함한 전체 프론트엔드 테스트에서는 21개 변이가 모두 Killed됐습니다. 백엔드 정책에서도 Mutmut의 9개 변이를 모두 탐지했습니다.
>
> 세 번째는 점수 자체보다 실행 범위와 남은 결과를 함께 봐야 한다는 것입니다. 100%는 선택한 범위의 결과이고, Survived는 사람이 요구사항과 테스트를 다시 검토할 출발점입니다.
>
> 향후 AI를 연결하더라도 AI는 분석과 테스트 후보 제안을 담당하고, 최종 판정은 반복 가능한 테스트 하네스와 CI가 담당해야 합니다.
>
> 품질의 기준은 테스트를 몇 개 만들었는가가 아니라, 우리가 걱정하는 잘못을 그 테스트가 실제로 구분하는가입니다.
>
> 이상으로 발표를 마치겠습니다. 감사합니다.

---

# 발표 전 준비

## 최초 실행 또는 의존성 변경 후

실행 중인 발표 서버가 있다면 먼저 해당 Git Bash에서 Ctrl+C로 종료한다.

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/setup.sh
~~~

## 리허설 또는 코드·테스트 변경 후

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/test.sh
./scripts/generate-reports.sh
~~~

확인해야 할 마지막 출력:

~~~text
[PASS] All frontend and backend baseline checks passed.
[PASS] Presentation reports are ready.
~~~

## 발표 직전

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/start.sh --require-reports
~~~

확인 주소:

- 발표 UI: http://127.0.0.1:4173
- API 상태: http://127.0.0.1:8000/health

발표 중에는 setup이나 전체 Mutation 리포트 생성을 다시 실행하지 않는다. 발표가 끝나면 실행 중인 Git Bash에서 Ctrl+C를 누른다.

---

# 발표 중 장애 대응

## 1. UI가 열리지 않을 때

현재 서버 터미널에서 Ctrl+C로 종료한 후 다시 실행한다.

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/start.sh --require-reports
~~~

## 2. API가 offline으로 보일 때

~~~bash
curl -fsS http://127.0.0.1:8000/health
~~~

health 확인이 실패하면 발표 UI의 FE/BE parity를 실제 증거로 사용하지 않는다.

## 3. 리포트가 missing 또는 error일 때

다음 문장으로 설명한다.

> 현재 화면이 실제 리포트를 검증하지 못한 상태이므로 이 점수를 품질 증거로 사용하지 않겠습니다. 리포트 생성 및 검증 절차를 설명하고, 확인되지 않은 숫자는 결론에 포함하지 않겠습니다.

리포트를 다시 만들 때는 발표를 중단한 뒤 실행한다.

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/generate-reports.sh
./scripts/start.sh --require-reports
~~~

## 4. 루트에서 npm test가 ENOENT로 실패할 때

원인:

~~~text
프로젝트 루트에는 package.json이 없다.
package.json은 frontend 디렉터리에 있다.
~~~

권장 실행:

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/test.sh
~~~

## 5. vitest를 찾을 수 없을 때

의존성 준비 후 다시 검사한다.

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/setup.sh
./scripts/test.sh
~~~

## 6. npm ci가 esbuild.exe EPERM으로 실패할 때

실행 중인 Vite가 esbuild를 사용 중일 가능성이 높다. 서버 터미널에서 Ctrl+C로 종료한 뒤 실행한다.

~~~bash
cd /c/Users/tvcf_project/AI_Mutation_Demo
./scripts/setup.sh
~~~

---

# 예상 질문과 답변

## 1. 코드 커버리지와 Mutation Testing은 무엇이 다른가요?

> 커버리지는 테스트가 코드를 실행했는지 보여 줍니다. Mutation Testing은 그 코드의 동작이 바뀌었을 때 assertion이 차이를 발견하는지 확인합니다. 실행 여부와 결함 판별력은 서로 다른 질문입니다.

## 2. Mutation score 100%면 테스트가 완벽한가요?

> 아닙니다. 지정한 production 파일과 테스트 범위에서 도구가 생성한 변이를 모두 탐지했다는 뜻입니다. 선택하지 않은 장애, 잘못 정의된 요구사항, DB·네트워크·브라우저 통합 문제는 별도 검증이 필요합니다.

## 3. Survived가 나오면 무조건 테스트를 추가하나요?

> 아닙니다. 먼저 실제로 관찰 가능한 동작 차이가 있는지 확인합니다. 테스트 누락, 요구사항 질문, 동치 mutant, 현재 범위 밖, 실행 환경 문제 중 무엇인지 분류한 뒤 대응합니다.

## 4. 변이는 개발자가 직접 작성해야 하나요?

> 일반 실행에서는 작성하지 않습니다. StrykerJS와 Mutmut가 설정된 production 범위에서 변이를 자동 생성하고 기존 테스트를 실행합니다. 개발자는 Survived의 의미를 판단하고 필요한 요구사항 테스트를 보강합니다.

## 5. 화면의 대표 mutant가 실제 Stryker 결과인가요?

> 아닙니다. 대표 mutant 비교는 입력이 정상 구현과 잘못된 구현을 구분하는 원리를 설명하는 시뮬레이션입니다. 실제 Killed와 Survived는 아래 JSON 리포트 카드에서만 판정합니다.

## 6. weak 실행은 가짜 결과인가요?

> 아닙니다. 동일한 production 파일과 동일한 21개 mutant에 대표 테스트 8개만 적용한 실제 Stryker 실행입니다. 다만 의도적으로 테스트를 제한한 교육용 실행이므로 품질 게이트와 합산하지 않습니다.

## 7. StrykerJS 21개와 Mutmut 9개 중 어느 쪽이 더 좋은가요?

> 직접 비교할 수 없습니다. 언어, mutation operator, 탐색 범위와 테스트 선택 방식이 다릅니다. 각 실행 안에서 지정한 범위의 Survived나 미실행 결과가 남았는지 확인해야 합니다.

## 8. 백엔드 전체 pytest 38개를 mutant마다 전부 실행하나요?

> 아닙니다. 38개는 백엔드 전체 baseline 수치입니다. Mutmut 설정은 Python 정책 파일 하나와 정책 unit 테스트 파일의 18개 사례로 범위를 좁혔습니다.

## 9. 백엔드는 왜 WSL에서 실행하나요?

> 현재 고정한 Mutmut 3.6.0이 프로세스 fork가 가능한 환경을 요구하기 때문입니다. Windows에서는 Git Bash wrapper가 WSL Ubuntu 안의 Mutmut를 실행합니다.

## 10. Cosmic Ray를 사용하지 않은 이유는 무엇인가요?

> 이번 발표는 실행 경로와 설명을 단순하게 유지하기 위해 Python Mutation 도구를 Mutmut 하나로 표준화했습니다. Cosmic Ray를 함께 넣으면 설치·명령·리포트 체계가 늘어나지만 핵심 학습 내용은 중복되므로 범위에서 제외했습니다.

## 11. UI에서 버튼을 누르면 Stryker와 Mutmut가 즉시 실행되나요?

> 아닙니다. UI 조작은 정상 FE·BE 정책과 대표 시뮬레이션을 즉시 계산합니다. 실제 Mutation 리포트는 발표 전에 generate-reports.sh로 생성하고 UI가 JSON을 읽습니다.

## 12. Mutation Testing은 너무 느리지 않나요?

> 전체 애플리케이션을 모두 변이하면 비용이 큽니다. 현재처럼 중요한 순수 정책 파일로 범위를 제한하고, 관련 테스트 선택, 병렬 worker와 개발용 캐시를 사용해야 합니다. 빠른 개발 피드백과 release용 fresh 검증도 분리하는 것이 좋습니다.

## 13. Mutmut 캐시 때문에 오래된 결과가 남을 수 있지 않나요?

> 그 가능성이 있습니다. 현재 wrapper는 개발 반복 속도를 위해 mutants 캐시를 유지합니다. 현재 검증기는 리포트 내용은 확인하지만 source·test·config hash 기반 freshness는 확인하지 않습니다. 실제 CI 도입 시에는 cached 개발 실행과 fresh 최종 게이트를 분리하고 manifest hash 검증을 추가해야 합니다.

## 14. AI는 현재 어디에 사용됐나요?

> 현재 구현 범위에는 AI 자동 분석이나 자동 수정이 포함되지 않았습니다. 마지막 슬라이드에서 향후 AI가 Survivor를 분류하고 테스트 후보를 제안하는 확장 방법만 설명합니다. 최종 판정은 기존 하네스와 사람이 담당합니다.

## 15. MCP가 꼭 필요한가요?

> 현재처럼 한 저장소와 한 실행 흐름에서는 필요하지 않습니다. 여러 IDE나 AI 클라이언트, 여러 저장소가 같은 Mutation 하네스를 공통으로 호출해야 할 때 선택적으로 추가할 수 있습니다. MCP는 Mutation 엔진이나 품질 판정기가 아니라 표준 연결 인터페이스입니다.

---

# 발표에서 혼동하면 안 되는 표현

| 피해야 할 표현 | 정확한 표현 |
|---|---|
| 테스트가 통과했으니 품질이 보장됐다 | 정상 baseline을 통과했고, 선택한 mutant에 대한 판별력을 추가로 확인했다 |
| 화면의 대표 mutant가 Stryker에서 Survived했다 | 대표 영역은 시뮬레이션이고 실제 survivor는 weak JSON 리포트의 상수 반환 세 건이다 |
| Stryker 21점, Mutmut 9점이다 | 서로 다른 범위에서 Stryker 21개, Mutmut 9개 변이를 각각 탐지했다 |
| Mutation score 100%이므로 버그가 없다 | 지정한 범위의 생성된 변이를 모두 탐지했다 |
| Survived는 실제 버그다 | 테스트·요구사항·동치 여부를 검토할 후보이다 |
| weak 점수도 전체 점수에 포함한다 | weak는 별도 교육 실행이며 품질 게이트와 합산하지 않는다 |
| UI 클릭 시 Mutation 도구가 실행된다 | Mutation 리포트는 사전에 생성하고 UI는 JSON을 읽는다 |
| Mutmut 결과는 항상 fresh다 | 현재는 개발용 캐시를 유지하며 freshness hash 검증은 향후 보완점이다 |
| AI가 테스트 품질을 최종 판정한다 | AI는 향후 분석·후보 제안 역할이고 하네스와 사람이 최종 판정한다 |

---

# 공식 사용 문서

발표 중 링크를 모두 열 필요는 없다. 질문이 나왔을 때 설정과 명령의 근거로 사용한다.

| 범위 | 공식 문서 | 발표에서 연결할 내용 |
|---|---|---|
| 개념 영상 | [ArjanCodes · Software Testing Theory](https://www.youtube.com/watch?v=K47pr6lPxsA&t=533s) | Arjan Egges가 Mutmut로 설명하는 08:53-12:03 구간과 YouTube 한글 자동 번역 자막 사용 |
| Mutation 개념 | [Stryker 공식 Mutation Testing 설명](https://stryker-mutator.io/docs/) | Killed, Survived와 커버리지의 차이 |
| Stryker 상태와 점수 | [Mutant states and metrics](https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/) | Killed, Survived, NoCoverage, Timeout과 점수 계산 |
| StrykerJS 실행 | [Usage](https://stryker-mutator.io/docs/stryker-js/usage/) | Stryker run의 실행 흐름 |
| StrykerJS 설정 | [Configuration](https://stryker-mutator.io/docs/stryker-js/configuration/) | mutate, testFiles, reporter, concurrency, threshold |
| Vitest 연동 | [Stryker Vitest runner](https://stryker-mutator.io/docs/stryker-js/vitest-runner/) | related와 perTest 방식 |
| Vitest 3 | [Vitest 3 CLI](https://v3.vitest.dev/guide/cli) | vitest run의 일회성 실행 |
| FastAPI | [FastAPI First Steps](https://fastapi.tiangolo.com/tutorial/first-steps/) | API 경로와 서버 실행 |
| pytest | [pytest usage](https://docs.pytest.org/en/stable/how-to/usage.html) | python -m pytest 실행 |
| Mutmut 3.6 요구사항 | [Mutmut 3.6 README](https://github.com/boxed/mutmut/blob/3.6.0/README.rst) | WSL 요구사항, 실행·결과·workflow |
| Mutmut 내부 구조 | [Mutmut 3.6 Architecture](https://github.com/boxed/mutmut/blob/3.6.0/ARCHITECTURE.rst) | 테스트 추적, 관련 테스트 실행, 캐시 |
| uv | [Locking and syncing](https://docs.astral.sh/uv/concepts/projects/sync/) | lock 파일 기준 Python 환경 |
| npm | [npm scripts](https://docs.npmjs.com/cli/using-npm/scripts/) | package.json scripts 실행 |
| WSL | [Microsoft Learn WSL 설치](https://learn.microsoft.com/en-us/windows/wsl/install) | Windows에서 Linux 실행 환경 준비 |
| MCP 향후 방법론 | [MCP Architecture](https://modelcontextprotocol.io/docs/learn/architecture) | Tools, Resources, Prompts와 client-server 구조 |

---

# 선택적 외부 연구 근거

이 자료는 문제의식을 설명하는 보조 근거다. 이 프로젝트의 성능 수치로 일반화하지 않는다.

| 자료 | 안전한 발표 연결 |
|---|---|
| [Stackademic · Mutmut와 GitHub Actions 자동화 사례](https://blog.stackademic.com/automating-mutation-testing-with-mutmut-and-github-actions-9767b4fc75b5) | Mutation 실행 → 캐시 → artifact 업로드라는 CI 구성 패턴을 설명할 때 사용한다. 글의 `--CI`, `mutmut html`, `.mutmut-cache`는 이전 Mutmut 계열 예시이며, 이 프로젝트의 Mutmut 3.6.0은 `mutants/`, `mutmut results`, `mutmut export-cicd-stats`를 사용한다 |
| [SWE-Mutation · Findings of ACL 2026](https://aclanthology.org/2026.findings-acl.1976/) | LLM 테스트가 실행된다는 사실과 현실적인 결함을 구분하는 능력은 별도로 평가해야 한다 |
| [Meta · Mutation-guided LLM-based Test Generation](https://arxiv.org/abs/2501.12862) | Mutation으로 관심 fault와 테스트 후보, 사람 검토를 연결한 산업 연구 사례 |
| [Microsoft · Precise Debugging Benchmark](https://www.microsoft.com/en-us/research/publication/precise-debugging-benchmark-is-your-model-debugging-or-regenerating/) | 기존 테스트 통과와 정밀한 코드 수정은 같은 지표가 아니다 |

---

# 최종 암기 문장

## 10초 요약

> Mutation Testing은 production 코드를 임시로 조금씩 틀리게 바꾸고, 기존 테스트가 그 잘못을 실제로 거부하는지 확인하는 테스트 품질 검증입니다.

## 30초 요약

> 이 프로젝트는 AdMarket의 입찰, 권한, 계약, 예산 정책을 React와 FastAPI로 구현하고, 프론트에는 StrykerJS, 백엔드에는 Mutmut를 적용했습니다. 대표 테스트만 사용하면 실제로 세 mutant가 Survived하지만, 빠진 거부와 성공 분기를 포함하면 프론트 21개와 백엔드 9개 변이를 모두 탐지합니다. 핵심은 테스트 개수가 아니라 잘못된 비즈니스 동작을 구분하는 판별력입니다.

## 마지막 한 문장

> 품질의 기준은 테스트를 몇 개 만들었는가가 아니라, 우리가 걱정하는 잘못을 그 테스트가 실제로 구분하는가입니다.
