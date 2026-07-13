# 최종 40분 발표 운영안

## 발표 제목

**테스트는 각 팀이, 품질 기준은 함께**

부제: **AI가 만든 테스트가 실제 결함을 구분하는가?**

- 대상: 프론트엔드·백엔드 개발자
- 총 시간: 발표 38분 + 질문 또는 시간 보정 2분
- 발표 형태: Notion 설명 → 브라우저 실습 → 회사 적용 형식 → Notion 마무리
- 핵심 질문: `모든 테스트가 통과한다`는 사실만으로 그 테스트가 실제 오류를 잡는다고 말할 수 있는가?
- 핵심 결론: 테스트 파일과 도구는 각 팀이 소유하고, 중요한 위험과 테스트 품질을 해석하는 기준은 함께 공유한다.

`상세 발표 스크립트`의 00:00-38:00까지만 실제 발표 범위다. 그 뒤의 운영 메모, 예상 질문, 검증 명령은 발표 중 읽지 않는 부록이다.

> 이 발표는 StrykerJS, Mutmut, Cosmic Ray의 점수를 비교하는 발표가 아니다. AI가 만든 테스트를 포함해, 기존 테스트가 우리가 걱정하는 작은 결함을 실제로 구분하는지 확인하는 방법을 소개하는 발표다.

---

## 발표의 범위

### 반드시 전달할 내용

1. 일반 테스트가 모두 통과해도 중요한 경계와 조건 조합을 놓칠 수 있다.
2. Mutation Testing은 production 코드를 작게 바꾸고 기존 테스트가 그 차이를 발견하는지 확인한다.
3. 프론트엔드는 Vitest 뒤에 StrykerJS를, 백엔드는 같은 pytest suite 뒤에 Mutmut 또는 Cosmic Ray를 붙일 수 있다.
4. 프론트와 백엔드는 같은 테스트 파일이나 같은 점수를 공유하지 않는다.
5. 공유하는 것은 비즈니스 위험, API 계약, `Survived`를 해석하는 기준이다.
6. AI는 테스트 초안을 만드는 데 사용하고, 요구사항과 survivor의 최종 판단은 사람이 맡는다.

### 이 발표가 주장하지 않는 것

- Mutation score 100%가 제품의 무결성을 보장한다.
- StrykerJS, Mutmut, Cosmic Ray의 점수를 직접 비교할 수 있다.
- Mutmut가 FastAPI의 공식 도구이거나 업계 표준이다.
- 실제 서비스에서 프론트와 백엔드가 같은 비즈니스 계산을 중복 구현해야 한다.
- Meta가 StrykerJS, Mutmut, Cosmic Ray 중 하나를 사용했다.
- 현재 회사 production 저장소에 Mutation Testing이 이미 도입돼 있다.
- Mutation Testing이 Playwright, integration test, E2E test를 대체한다.

> 기본 배송 데모에 같은 규칙의 JavaScript와 Python 구현이 있는 이유는 두 생태계의 동작을 한 화면에서 설명하기 위해서다. 실제 서비스에서는 최종 비즈니스 판정은 소유 계층에 두고, 프론트는 API 응답 표시와 사용자 흐름을 테스트한다.

---

## 40분 전체 시간표

| 시간 | 구간 | 핵심 결과 | 화면 |
|---:|---|---|---|
| 00:00-02:00 | 오프닝 | 발표 질문과 결론을 먼저 제시 | Notion 1 |
| 02:00-05:00 | 왜 지금 필요한가 | AI 생성 속도와 검증 신뢰는 별개 | Notion 2 |
| 05:00-07:00 | Mutation Testing | `Killed`, `Survived`, `NoCoverage` 이해 | Notion 3 |
| 07:00-11:00 | FE·BE 역할과 도구 선택 | 테스트 소유권은 분리하고 Python 도구는 환경·목적으로 선택 | Notion 4 |
| 11:00-12:00 | 실습 안내 | 다섯 단계와 화면 읽는 법 이해 | 브라우저 |
| 12:00-17:00 | 경계값 실습 | `>=`와 `>`를 구분하는 50,000원 | 브라우저 |
| 17:00-20:00 | OR 결정표 | 한 조건만 참인 조합의 필요성 | 브라우저 |
| 20:00-22:00 | AND 상태표 | 한 상태만 준비된 조합의 필요성 | 브라우저 |
| 22:00-24:00 | 입력 계약 | 음수·NaN·Infinity·0을 명시 | 브라우저 |
| 24:00-26:00 | 결과 해석 | 점수보다 survivor와 범위를 읽기 | 브라우저 |
| 26:00-32:00 | 회사 적용 형식 | 테스트 설계를 FE·BE 구조에 각각 적용 | IDE 또는 Notion 5 |
| 32:00-36:00 | 현업 운영안 | AI 작성 → Mutation 검증 → 사람 판단 → PR | Notion 6 |
| 36:00-38:00 | 한계와 결론 | 무엇을 증명하고 무엇은 증명하지 않는지 정리 | Notion 7 |
| 38:00-40:00 | 질문·시간 보정 | 질문 1~2개 또는 앞 구간 초과 흡수 | Notion 7 |

### 시간을 지키는 기준

- 12분이 됐을 때 반드시 경계값 실습을 시작한다.
- 26분이 됐을 때 브라우저 실습을 끝내고 회사 적용으로 넘어간다.
- 32분이 됐을 때 도구 세부 설명을 중단하고 운영 방식으로 넘어간다.
- 36분이 됐을 때 어떤 내용 중간이더라도 결론 화면으로 이동한다.
- 전체 Mutation 실행은 발표 중에 하지 않는다. 미리 생성하고 검증한 실제 report를 사용한다.

---

## 화면 구성과 이동 순서

화면 전환은 네 번으로 제한한다.

1. `Notion`: 제목, 문제, 외부 근거, 개념, 역할
2. `브라우저`: 배송 규칙의 1~5단계 실습
3. `IDE 또는 Notion`: `examples/admarket/` 디렉터리와 회사 형식
4. `Notion`: 현업 운영안, 한계, 결론

발표 중 터미널에서 기다리는 시간은 만들지 않는다. 일반 테스트 결과는 발표 전에 실행한 터미널 탭을 잠깐 보여 주거나 Notion에 결과 한 줄만 적는다.

### 발표 시작 전 열어 둘 것

- Notion 발표 문서의 첫 페이지
- `http://127.0.0.1:4173`
- IDE의 `examples/admarket/` 디렉터리
- 필요하면 일반 테스트가 통과한 터미널 탭
- 네트워크가 없어도 열 수 있도록 외부 자료의 핵심 문장과 출처 링크를 Notion에 기록

### Notion은 일곱 화면으로 만든다

| 화면 | 제목 | 화면에 남길 내용 |
|---:|---|---|
| 1 | 테스트는 각 팀이, 품질 기준은 함께 | 제목, 부제, 핵심 질문 한 줄 |
| 2 | 테스트 통과만으로 충분한가 | 외부 근거 네 개와 공통 결론 한 줄 |
| 3 | 코드를 일부러 조금 틀리게 바꿔 본다 | `>= → >` diff와 세 핵심 상태 |
| 4 | 무엇을 따로 관리하고 무엇을 공유하는가 | FE·BE·공동 역할과 Mutmut·Cosmic 선택표 |
| 5 | 테스트 설계를 회사 형식으로 옮기기 | 디렉터리 트리, 네 설계 대응, `0.01` survivor, Cosmic·Mutmut 실제 경로 |
| 6 | 실제 개발 흐름 | 일곱 단계 흐름과 PR 네 질문 |
| 7 | 확인하는 것과 확인하지 못하는 것 | 한계 네 줄과 최종 문장 |

Notion에는 전체 스크립트를 그대로 띄우지 않는다. 위 표의 내용만 청중에게 보여 주고, 상세 멘트와 운영 메모는 발표자용 토글 안에 넣는다.

---

# 상세 발표 스크립트

## 00:00-02:00 오프닝

### 화면

Notion 첫 화면에 제목과 다음 질문만 크게 둔다.

> 모든 테스트가 통과하면, 그 테스트가 실제 오류를 잘 잡는다고 말할 수 있을까?

### 말할 내용

> 회사에서 Claude나 Codex로 코드뿐 아니라 테스트도 빠르게 만들 수 있게 됐습니다. 그런데 테스트가 생성됐고 모두 통과했다는 사실과, 그 테스트가 실제 결함을 잡는다는 사실은 같지 않습니다.
>
> 오늘은 프론트와 백엔드 중 누가 테스트를 더 잘 만드는지 비교하지 않겠습니다. 각 팀이 자기 코드와 테스트를 그대로 소유하면서, 그 테스트가 작은 잘못을 실제로 발견하는지 확인하는 방법을 보겠습니다.
>
> 결론부터 말씀드리면 테스트 소유권은 각 팀에 두고, 중요한 위험과 테스트 품질을 판단하는 기준은 함께 공유하자는 발표입니다.

### 청중 질문

> `49,000원은 유료 배송`, `60,000원은 무료 배송`이라는 테스트가 통과한다면, 정확히 `50,000원`의 규칙까지 검증됐다고 보시나요?

대답을 길게 받지 않고 바로 다음 문장으로 연결한다.

> 잠시 뒤 이 한 값 때문에 통과하던 테스트의 의미가 어떻게 달라지는지 직접 보겠습니다.

---

## 02:00-05:00 왜 지금 필요한가

### 화면

Notion 한 페이지에 네 자료를 작은 카드나 표로 배치한다. 수치를 읽는 슬라이드가 아니라 흐름을 보여 주는 슬라이드다.

```text
AI 수정의 정밀성 문제 → AI 테스트의 판별력 문제
→ mutation-guided 산업 사례 → PR 흐름으로 연결하려는 움직임
```

### 말할 내용

> 첫 번째로 Microsoft Research의 Precise Debugging Benchmark는 일부 최신 코딩 모델이 unit test pass rate는 76%를 넘었지만 edit precision은 45%보다 낮았다고 보고했습니다. 이 연구는 Mutation Testing 연구가 아닙니다. 테스트를 통과했다는 사실만으로 AI가 필요한 부분만 정밀하게 고쳤다고 판단할 수 없다는 문제 제기입니다.
>
> 두 번째로 2026년 SWE-Mutation 연구는 800개 원본에서 만든 2,636개 변이와 7개 모델을 사용해, 자동 생성된 테스트가 형식상 실행되는 것과 원래 결함을 구분하는 것은 다를 수 있음을 평가했습니다. 발표에서는 특정 모델의 숫자를 일반 성능처럼 확대하지 않고, 판별력을 별도로 확인해야 한다는 결론만 사용하겠습니다.
>
> 세 번째로 Meta는 자체 ACH 시스템에서 관심 있는 fault를 mutant로 만들고, 그것을 잡는 테스트를 생성해 일반 diff, CI, 코드 리뷰 흐름으로 보냈습니다. Meta가 오늘 소개하는 StrykerJS, Mutmut, Cosmic Ray를 썼다는 뜻은 아니고, `AI가 만든 테스트도 실제 fault를 잡는지 검증한다`는 방법론의 산업 사례입니다.
>
> Gartner도 2026년 웨비나에서 mutation-guided test hardening을 PR workflow에 연결하는 주제를 다뤘습니다. 이것은 효과를 입증한 실험 논문이 아니라, 이 문제가 실무 품질 운영의 주제가 됐다는 신호로만 보겠습니다.

### 이 구간의 결론

> 코드나 테스트가 생성됐는지, 현재 테스트가 초록색인지에서 멈추지 말고, 우리가 걱정하는 작은 결함을 실제로 구분하는지 확인할 방법이 필요합니다.

### 근거

- [Microsoft Research: Precise Debugging Benchmark](https://www.microsoft.com/en-us/research/publication/precise-debugging-benchmark-is-your-model-debugging-or-regenerating/)
- [ACL Anthology: SWE-Mutation](https://aclanthology.org/2026.findings-acl.1976/)
- [Meta Engineering: LLM-powered bug catchers](https://engineering.fb.com/2025/02/05/security/revolutionizing-software-testing-llm-powered-bug-catchers-meta-ach/)
- [Gartner: Use AI Mutation Testing to Improve Software Quality](https://www.gartner.com/en/webinar/830638/1839333-use-ai-mutation-testing-to-improve-software-quality)

### 전환 문장

> 그 확인 방법으로 오늘 사용할 것이 Mutation Testing입니다.

---

## 05:00-07:00 Mutation Testing 설명

### 화면

다음 diff를 먼저 보여 준다.

```diff
- orderTotal >= 50_000
+ orderTotal > 50_000
```

### 말할 내용

> Mutation Testing은 테스트 코드를 바꾸는 도구가 아닙니다. production 코드를 아주 작게 일부러 틀리게 바꾸고, 원래 테스트를 다시 실행하는 방식입니다.
>
> 여기서는 `50,000원 이상`을 `50,000원 초과`로 바꿨습니다. 기존 테스트가 실패하면 이 작은 잘못을 발견했으므로 `Killed`입니다. 테스트가 계속 통과하면 코드가 바뀌었는데도 차이를 놓친 것이므로 `Survived`입니다. 코드 자체를 한 번도 실행하지 않았다면 `NoCoverage`입니다.

### 결과 용어

| 상태 | 발표에서 사용할 뜻 | 다음 행동 |
|---|---|---|
| `Killed` | 테스트가 변경된 동작을 발견함 | 현재 테스트가 이 위험을 구분함 |
| `Survived` | 코드는 실행됐지만 테스트가 차이를 놓침 | 요구사항·입력·assertion 검토 |
| `NoCoverage` | 해당 코드가 테스트에서 실행되지 않음 | 테스트 범위 또는 대상 범위 검토 |
| `Timeout` | 변이 후 테스트가 끝나지 않음 | 무한 반복·성능 문제 확인 |
| `Ignored` | 설정에서 명시적으로 제외함 | 제외 범위와 이유 확인 |

### 반드시 덧붙일 내용

> Mutation score는 선택한 변이 중 테스트가 발견한 비율입니다. 100%라고 제품이 완벽하다는 뜻은 아닙니다. 선택하지 않은 결함, 등가 변이, API 계약, DB나 브라우저 통합 문제는 별도 테스트가 필요합니다. 숫자보다 중요한 것은 `어떤 작은 잘못이 왜 살아남았는가`입니다.

### 전환 문장

> 같은 질문을 프론트와 백엔드에 적용하되, 테스트와 도구의 소유권은 섞지 않겠습니다.

---

## 07:00-11:00 프론트·백엔드 역할과 Python 도구 선택

### 화면

| 구분 | 프론트엔드 | 백엔드 | 함께 합의 |
|---|---|---|---|
| 소유 코드 | 화면 상태, 사용자 동작, 응답 처리 | 비즈니스 규칙, API, DB | API 계약과 중요한 위험 |
| 일반 테스트 | Vitest, Playwright | pytest unit, integration, e2e | 인수 시나리오 |
| 변이 도구 | StrykerJS | Mutmut 또는 Cosmic Ray | 결과 해석 기준 |
| 주로 볼 대상 | 빠른 TS/JS policy·util·mapper | 빠른 Python policy·service | 경계·권한·실패 조건 |

### 말할 내용

> 프론트와 백엔드가 같은 테스트를 관리하자는 이야기가 아닙니다. 백엔드는 비즈니스 판정과 API 계약을 테스트하고, 프론트는 그 응답을 올바르게 표시하고 버튼 상태와 오류 흐름을 처리하는지 테스트합니다.
>
> 프론트의 기존 Vitest 뒤에는 StrykerJS를 붙입니다. 백엔드는 pytest를 다시 작성하지 않고 Mutmut나 Cosmic Ray가 같은 suite를 반복 실행하게 합니다. 도구별 mutation operator와 대상이 다르므로 점수로 팀이나 도구를 비교하지 않습니다.
>
> 함께 합의할 것은 `마감 당일도 참여 가능한가`, `한쪽 동의만 있으면 진행을 막는가`, `오류 응답에서 버튼을 비활성화하는가` 같은 위험 시나리오입니다.

### “Mutmut가 더 대중적이고 AI에 더 맞지 않나?”에 대한 답

| 질문 | 발표에서 답할 내용 |
|---|---|
| 더 대중적인가? | 공개 GitHub·PyPI 인지도 신호는 Mutmut가 우세하다. 단, 다운로드 수는 실제 FastAPI 채택률이나 품질 순위가 아니다. |
| FastAPI 표준인가? | 아니다. FastAPI 공식 문서는 pytest와 `TestClient`를 설명하지만 특정 mutation 도구는 지정하지 않는다. |
| AI에 더 적합한가? | 둘 다 AI 전용은 아니다. Mutmut의 증분 실행과 `browse`는 AI 테스트를 고치는 짧은 반복에 편하고, Cosmic Ray session은 실행 기록·재현·분산 작업 설명에 적합하다. |
| 오늘 왜 Cosmic Ray인가? | Mutmut 3.6.0은 `fork`가 필요해 Windows에서는 WSL로 실행해야 한다. 현재 native Windows 발표 경로는 이미 검증된 Cosmic Ray가 안정적이다. |

> 따라서 Cosmic Ray를 Mutmut로 전면 교체하지 않습니다. 오늘 라이브 Python 실습은 Cosmic Ray로 유지하고, WSL/Linux에서 실제로 실행되는 Mutmut 비교 경로도 함께 제공합니다. 회사 백엔드 개발자는 자기 실행 환경과 필요한 결과 형태에 맞춰 같은 pytest suite에 둘 중 하나를 연결하면 됩니다.

> 이 저장소의 Mutmut 3.6.0 설정은 `pyproject.toml`의 `[tool.mutmut]`을 사용합니다. 주요 명령은 `run`, `browse`, `results`, `apply`, `export-cicd-stats`이고, 예전 글에서 보이는 `mutmut html`은 현재 명령이 아닙니다. 또 v3는 함수 내부만 변이한다는 범위도 결과와 함께 밝혀야 합니다.

### 근거

- [Mutmut 공식 문서](https://mutmut.readthedocs.io/en/latest/)
- [Cosmic Ray 공식 문서](https://cosmic-ray.readthedocs.io/en/latest/)
- [FastAPI testing](https://fastapi.tiangolo.com/tutorial/testing/)
- [PyPA: PyPI 다운로드 분석 주의사항](https://packaging.python.org/en/latest/guides/analyzing-pypi-package-downloads/)

### 데모 중복에 대한 선제 설명

> 지금 볼 배송 데모는 도구의 원리를 비교하기 위해 같은 규칙을 JavaScript와 Python에 두었습니다. 실제 서비스에서 같은 계산을 양쪽에 복제하자는 뜻은 아닙니다.

### 전환 문장

> 이제 같은 원본 테스트가 모두 통과하는 상태에서, 학습용 다섯 묶음의 테스트 설계가 강해질 때 결과가 어떻게 바뀌는지 보겠습니다.

---

## 11:00-12:00 실습 화면 안내

### 화면 전환

브라우저 `http://127.0.0.1:4173`로 이동한다.

### 먼저 가리킬 곳

1. 상단의 네 규칙 탭: `배송 경계`, `OR 조건`, `AND 조건`, `입력 검증`
2. 왼쪽의 입력과 정상 결과
3. 오른쪽의 mutation diff와 상태
4. 오른쪽 위의 1~5단계 선택
5. 하단의 StrykerJS와 Python 집중 결과

### 말할 내용

> 이 화면은 실제 운영 서비스가 아니라 발표용 테스트 실험실입니다. 네 가지 배송 규칙을 통해 경계값, OR 결정표, AND 상태표, 입력 계약을 확인합니다.
>
> 1단계부터 5단계까지 원본 Vitest와 pytest는 모두 통과합니다. 단계의 차이는 테스트 성공 여부가 아니라, 일부러 넣은 잘못을 얼마나 구분하는가입니다.
>
> 이 다섯 단계는 회사의 도입 순서가 아닙니다. 한 테스트 묶음이 대표값에서 시작해 경계와 조건 조합, 입력 계약까지 강해지는 학습 순서입니다.

### 단계 요약

| 단계 | 추가되는 테스트 설계 | StrykerJS | Python 집중 변이 |
|---:|---|---:|---:|
| 1 | 대표 성공·실패 값 | 1/5, 20% | 0/4 |
| 2 | 정확한 무료 배송 경계 | 2/5, 40% | 1/4 |
| 3 | OR의 한 조건만 참인 행 | 3/5, 60% | 2/4 |
| 4 | AND의 한 상태만 참인 행 | 4/5, 80% | 3/4 |
| 5 | 유효·무효 입력 계약 | 5/5, 100% | 4/4 |

> Stryker의 선택 변이는 5개, Python 발표용 집중 변이는 4개이므로 두 점수를 비교하지 않습니다.

---

## 12:00-17:00 핵심 실습: 경계값

이 구간이 발표의 중심이다. 다른 구간이 늦어져도 이 실습은 생략하지 않는다.

### 1. 1단계 선택

상단에서 `배송 경계`, 오른쪽에서 `1 · 대표값`을 선택한다.

### 2. 대표값 확인

`49,000원`과 `60,000원`을 차례로 누른다.

### 말할 내용

> 현재 테스트는 49,000원이 유료 배송이고 60,000원이 무료 배송인지 확인합니다. 원본 코드는 두 테스트를 모두 통과합니다.

화면의 diff를 가리킨다.

```diff
- orderTotal >= 50_000
+ orderTotal > 50_000
```

> 그런데 `>=`를 `>`로 바꾼 코드도 49,000원과 60,000원에서는 결과가 같습니다. 그래서 이 경계 변이는 살아남습니다.

### 3. 청중에게 값을 묻기

> 정상 코드와 잘못된 코드를 가장 정확하게 구분하는 주문 금액은 얼마일까요?

2~3초 기다린 뒤 `50,000원`을 누른다.

> 정확히 50,000원일 때 정상 코드는 무료 배송이고 잘못된 코드는 유료 배송입니다. 테스트 개수를 무작정 늘린 것이 아니라 두 구현을 구분하는 한 입력을 찾은 것입니다.

### 4. 2단계 선택

오른쪽에서 `2 · 경계값`을 선택하고 `Survived`가 `Killed`로 바뀌는 것을 보여 준다. `DETECTED BY`에 표시된 실제 테스트 이름도 가리킨다.

> 이 한 행이 추가되면서 Stryker 결과는 40%, Python 집중 결과는 1/4가 됩니다. 중요한 것은 점수가 오른 사실보다 `50,000원부터 무료`라는 요구사항이 실행 가능한 테스트로 고정됐다는 점입니다.

### Stage 1의 20%를 묻기 전에 설명

> 1단계 Stryker가 0%가 아니라 20%인 이유는 같은 비교식에서 생성된 다른 단순 반전 변이 하나를 멀리 떨어진 대표값이 이미 잡았기 때문입니다. 하지만 오늘 선택한 네 비즈니스 위험 기준에서는 아직 0/4입니다. 분모가 다른 숫자를 같은 의미로 읽으면 안 됩니다.

### 핵심 문장

> 테스트가 전부 통과하는 것과, 중요한 경계를 구분하는 것은 다릅니다.

### 전환 문장

> 숫자 경계뿐 아니라 `또는`과 `그리고` 같은 조건 조합도 같은 문제가 생깁니다.

---

## 17:00-20:00 OR 결정표

### 조작

1. `OR 조건` 탭 선택
2. 2단계에서 `VIP + 60,000원`처럼 한 조건만 참인 상태 확인
3. OR가 AND로 바뀐 diff 확인
4. `3 · OR`로 이동해 `Killed` 확인

```diff
- isVip || orderTotal >= 100_000
+ isVip && orderTotal >= 100_000
```

### 말할 내용

> 규칙은 VIP이거나 100,000원 이상이면 익일 배송입니다. 둘 다 참인 `VIP·고액`과 둘 다 거짓인 `일반·소액`만 테스트하면 OR가 AND로 바뀌어도 결과가 같습니다.
>
> OR를 검증하려면 `VIP·소액`, `일반·고액`처럼 한 조건만 참인 두 행이 필요합니다. 3단계에서 이 행들이 추가돼 변이가 죽습니다.

### 화면에 보여 줄 결정표

| VIP | 100,000원 이상 | 기대 결과 |
|---|---|---|
| 예 | 예 | 익일 배송 |
| 예 | 아니오 | 익일 배송 |
| 아니오 | 예 | 익일 배송 |
| 아니오 | 아니오 | 일반 배송 |

### 회사 연결 한 문장

> 이 설계는 회사 예제에서 `master 또는 admin이면 관리 가능` 같은 권한 규칙으로 그대로 옮길 수 있습니다.

### 전환 문장

> OR는 한 조건만 참인 성공 행이 중요했다면, AND는 한 상태만 준비된 실패 행이 중요합니다.

---

## 20:00-22:00 AND 상태표

### 조작

1. `AND 조건` 탭 선택
2. `결제 완료 + 재고 없음` 확인
3. AND가 OR로 바뀐 diff 확인
4. `4 · AND`로 이동해 `Killed` 확인

```diff
- paymentCompleted && stockAvailable
+ paymentCompleted || stockAvailable
```

### 말할 내용

> 주문은 결제가 완료되고 재고도 있어야 확정됩니다. 둘 다 준비됐거나 둘 다 준비되지 않은 경우만 보면 AND가 OR로 바뀌어도 차이를 놓칠 수 있습니다.
>
> 그래서 `결제만 완료`, `재고만 있음`이라는 두 실패 상태를 추가합니다. 한쪽 상태만으로 주문이 확정되는 위험을 4단계 테스트가 발견합니다.

### 화면에 보여 줄 상태표

| 결제 완료 | 재고 있음 | 주문 확정 |
|---|---|---|
| 예 | 예 | 가능 |
| 예 | 아니오 | 불가 |
| 아니오 | 예 | 불가 |
| 아니오 | 아니오 | 불가 |

### 회사 연결 한 문장

> 회사 예제에서는 `요청자 동의와 파트너 동의가 모두 있어야 진행` 같은 상태 규칙에 적용합니다.

---

## 22:00-24:00 입력 계약

### 조작

1. `입력 검증` 탭 선택
2. 4단계의 `NoCoverage` 확인
3. 화면에서 `-1,000`, `NaN`, `50,000`을 선택
4. `5 · 입력`으로 이동해 `Killed` 확인
5. 아래 테스트 입력 표에서 `+Infinity`, `-Infinity`, `0원` 행 확인

```diff
- !Number.isFinite(orderTotal) || orderTotal < 0
+ !Number.isFinite(orderTotal) && orderTotal < 0
```

### 말할 내용

> 앞의 네 단계에서는 이 입력 검증 함수를 테스트하지 않아 `NoCoverage`입니다. 5단계에서는 함수의 입력 계약을 표로 작성합니다.
>
> 배송 데모의 계약은 `0 이상의 유한수`입니다. 따라서 음수, NaN, 양·음의 무한대는 invalid이고 0은 valid입니다. 예외 하나를 임의로 추가한 것이 아니라 함수가 받는 값의 범위를 명시한 것입니다.

### 화면에 보여 줄 입력 계약

| 입력 분류 | 예 | 기대 결과 |
|---|---:|---|
| 정상 유한수 | 100,000 | valid |
| 영 | 0 | valid |
| 음수 | -1 | invalid |
| 숫자 아님 | NaN | invalid |
| 무한대 | Infinity, -Infinity | invalid |

### 요구사항 차이 강조

> 잠시 뒤 회사 예산 예제는 `0보다 큰 유한수`가 계약이므로 0도 invalid입니다. 테스트 패턴은 재사용할 수 있지만 기대 결과는 해당 서비스 요구사항에서 다시 정의해야 합니다.

### 핵심 문장

> Mutation Testing이 테스트를 대신 설계한 것이 아닙니다. 사람이 정의한 계약에서 빠진 입력을 구체적으로 드러낸 것입니다.

---

## 24:00-26:00 결과를 올바르게 읽는 법

### 화면

하단 요약과 오른쪽 report 출처를 가리킨다.

### 말할 내용

> 화면의 결과는 임의로 적은 숫자가 아니라 미리 실행한 실제 Stryker JSON과 Python 집중 결과를 읽습니다. 발표 중 전체 실행을 기다리지 않는 이유는 실습의 목적이 빌드 시간을 보는 것이 아니라 survivor를 해석하는 것이기 때문입니다.
>
> StrykerJS에는 발표에서 선택한 active mutant 5개와 `Ignored 32`가 있습니다. 32개를 실패에서 숨긴 것이 아니라, 네 비즈니스 위험만 설명하기 위해 코드에서 명시적으로 범위 밖으로 둔 변이입니다. 실제 적용에서는 제외 이유를 설정과 PR에 남겨야 합니다.
>
> Python의 `0/4 → 4/4`는 같은 네 위험을 빠르게 보여 주는 집중 데모입니다. 별도의 실제 Cosmic Ray session은 baseline, init, exec, report 순서로 전체 mutation을 실행했고 현재 배송 모듈의 29개 변이를 모두 잡습니다.
>
> 같은 pytest를 Mutmut 3.6.0으로 WSL에서 실행한 비교 경로도 있고 현재 9개 변이를 모두 잡습니다. 하지만 Mutmut v3는 함수 내부만 대상으로 삼고 Cosmic Ray와 operator도 다릅니다.
>
> `Stryker 5/5`, `Python 집중 4/4`, `Mutmut 9/9`, `Cosmic 전체 29/29`는 범위와 분모가 모두 다릅니다. 9 대 29를 도구의 탐지력이나 우열로 읽어서는 안 됩니다.

### 이 구간의 결론

> 점수는 선택한 범위의 요약이고, 실제 개선 작업은 `Survived`, `NoCoverage`, `Ignored`의 이유를 읽는 데서 시작합니다.

### 전환 문장

> 이제 배송 코드를 회사에 복사하는 것이 아니라, 방금 사용한 테스트 설계를 회사의 FE·BE 구조에 옮겨 보겠습니다.

---

## 26:00-32:00 회사 적용 형식

### 화면 전환

IDE에서 다음 디렉터리만 펼치거나, 같은 트리를 Notion에 보여 준다.

```text
examples/admarket/
├─ frontend/
│  ├─ apps/service/src/shared/mutation-demo/
│  │  ├─ admarket-policy.ts
│  │  └─ admarket-policy.test.ts
│  └─ stryker.config.mjs
└─ backend/
   ├─ app/core/mutation_demo/admarket_policy.py
   ├─ tests/unittests/core/mutation_demo/admarket_policy_test.py
   ├─ cosmic-ray.toml
   └─ pyproject.toml                 # [tool.mutmut]
```

### 26:00-27:00 예제의 성격

> 이 디렉터리는 실제 애드마켓 production 코드를 복사하거나 수정한 것이 아닙니다. 현재 FE의 co-located Vitest 형태와 BE의 `app`, `tests/unittests` 형태를 닮게 만든 합성 예제입니다.
>
> 배송 코드 자체를 가져가는 것이 아니라 경계값, 결정표, 상태표, 입력 계약이라는 테스트 설계를 가져갑니다.

### 27:00-29:00 설계 대응

| 배송 기본 실습 | 회사 형식의 합성 예제 | 테스트 설계 |
|---|---|---|
| 50,000원부터 무료 배송 | 마감 당일도 공고 참여 가능 | 정확한 경계값 |
| VIP 또는 고액 | master 또는 admin | OR 결정표 |
| 결제 완료와 재고 있음 | 요청자와 파트너 양쪽 동의 | AND 상태표 |
| 0 이상의 유한 주문 금액 | 0보다 큰 유한 예산 | 입력 계약 |

> 같은 시나리오를 공유하더라도 FE와 BE가 같은 assertion을 복사하는 것은 아닙니다. 백엔드는 최종 판정과 응답 계약을 테스트하고, 프론트는 받은 응답에 따른 버튼 상태, 라벨, 오류 UI를 테스트합니다.

### 29:00-30:30 실제 survivor 사례

> 이 예제를 처음 실행했을 때 백엔드의 `budget <= 0`이 `budget <= 1`로 바뀐 변이가 살아남았습니다. 정상값으로 100,000원만 사용했기 때문에 두 코드의 결과가 같았습니다.
>
> 요구사항을 다시 확인해 `0.01`도 정상 예산이라는 테스트를 추가한 뒤 그 변이가 죽었습니다. 테스트를 많이 추가한 것이 아니라 정상값의 가장 작은 쪽 경계를 구분한 것입니다.

```diff
- budget <= 0
+ budget <= 1
```

### 30:30-32:00 현재 구조에 연결

> FE 합성 예제는 Vitest 18개가 통과하고 StrykerJS의 선택 변이 21개를 잡습니다. BE 합성 예제는 같은 pytest 18개를 native Windows의 Cosmic Ray와 WSL의 Mutmut가 재사용합니다. 실측 결과는 Cosmic Ray 18/18, Mutmut 9/9 Killed입니다.
>
> 실제 프론트 개발자는 변경한 policy, util, mapper와 관련 Vitest에 StrykerJS를 실행하고 Playwright는 사용자 흐름 검증 역할로 유지합니다. 백엔드 개발자는 변경한 policy나 service와 대응 unit pytest를 Mutmut 또는 Cosmic Ray로 반복 실행하고, integration과 e2e는 기존 역할로 유지합니다.
>
> 회사 형식 BE에는 `cosmic-ray.toml`과 독립 `pyproject.toml [tool.mutmut]`을 모두 두었습니다. 테스트도 `from app...` import로 backend 디렉터리에서 독립 실행됩니다. 따라서 native Windows에서는 Cosmic Ray, Linux/WSL에서는 Mutmut라는 두 실제 경로를 같은 합성 코드와 pytest로 확인할 수 있습니다.
>
> 여기서도 18 대 9를 도구 우열로 읽지 않습니다. 같은 소스라도 생성 operator와 대상 범위가 다르기 때문에 각 결과는 자기 분모 안에서만 해석합니다.

```powershell
# FE StrykerJS + BE Cosmic Ray + BE Mutmut(WSL) 전체 검증
.\examples\admarket\run-example.ps1 -IncludeMutmut
```
>
> 현재 production 저장소에 Stryker, Mutmut, Cosmic Ray가 이미 설정돼 있다고 말하지 않겠습니다. 이 프로젝트는 적용했을 때의 파일 배치와 실행 단위를 독립된 예제로 검증한 것입니다.

### 발표자만 볼 메모

- 2026-07-14 로컬 확인 당시 실제 service Vitest baseline은 138개 중 131개 통과, mapper 계약 관련 7개 실패였다.
- 이 수치는 발표 핵심이 아니므로 본 발표에서는 말하지 않는다.
- 질문이 나오면 `기존 baseline이 green이어야 mutation 결과를 해석할 수 있다`는 원칙만 설명한다.
- 이 실패를 Stryker 실패라고 표현하지 않는다.

### 전환 문장

> 그러면 실제 업무에서 AI와 이 도구를 어떤 순서로 사용해야 하는지 한 흐름으로 정리하겠습니다.

---

## 32:00-36:00 현업 운영안

### 화면

Notion에 다음 일곱 단계를 가로 흐름으로 보여 준다.

```text
위험 정의 → 일반 테스트 baseline → AI 테스트 초안
→ 변경 모듈 Mutation → survivor 분류
→ 사람 리뷰 → PR 기록
```

### 32:00-34:00 개발자 작업 흐름

1. **사람이 규칙을 정의한다.**
   `마감 당일도 참여 가능`, `양쪽 동의가 필요`처럼 기대 결과를 먼저 합의한다.
2. **기존 일반 테스트를 통과시킨다.**
   baseline이 실패하면 Mutation 결과를 해석하지 않는다.
3. **AI가 테스트 초안을 만든다.**
   경계값, OR 결정표, AND 상태표, invalid input 후보를 요청한다.
4. **변경한 핵심 모듈만 Mutation Testing한다.**
   FE는 StrykerJS를 실행한다. BE는 Linux/WSL의 빠른 피드백이면 Mutmut, native Windows나 session 기록이 필요하면 Cosmic Ray를 같은 pytest에 연결한다.
5. **survivor를 분류한다.**
   테스트 누락, 요구사항 질문, 등가 변이, 현재 범위 밖 중 하나로 판단한다.
6. **사람이 테스트와 요구사항을 리뷰한다.**
   AI가 만든 assertion을 그대로 신뢰하지 않는다.
7. **PR에 범위와 판단을 기록한다.**
   숫자만 붙이지 않고 남은 결과와 수용 이유를 남긴다.

### AI에게 줄 실무형 요청 예시

```text
이 함수의 기대 동작을 변경하지 마라.
현재 테스트가 놓칠 수 있는 경계값, OR/AND 조건 조합,
유효하지 않은 입력을 표로 먼저 제안하라.
각 테스트가 어떤 잘못된 구현과 정상 구현을 구분하는지 설명하고,
확정되지 않은 요구사항은 assertion으로 가정하지 말고 질문으로 분리하라.
```

> AI는 후보를 넓히는 역할을 맡고, 무엇이 올바른 결과인지는 사람이 정합니다. Mutation Testing은 그 테스트가 적어도 선택한 작은 잘못을 구분하는지 기계적으로 확인합니다.

### 34:00-35:00 현재 개발자가 실행하는 방식

| 담당·환경 | 일반 테스트 | Mutation 실행과 결과 |
|---|---|---|
| FE 개발자 | 변경 모듈 관련 Vitest | StrykerJS로 관련 TS/JS 변이를 확인하고 survivor 근거를 PR에 기록 |
| BE 개발자 · Linux/WSL | 변경 모듈 관련 pytest | Mutmut `run → browse/results`, 필요하면 `apply`, CI 통계는 `export-cicd-stats` |
| BE 개발자 · native Windows 또는 session 기록 | 같은 pytest | Cosmic Ray `baseline → init → exec → report`, 필요하면 HTML·분산 실행 |
| FE·BE 공동 리뷰 | 각자 소유한 suite | 점수를 합치지 않고 API 계약, 경계, 권한, 실패 조건을 대조 |

> 이 표는 도입 로드맵이 아니라 지금 각 개발자가 변경한 코드에서 어떤 명령을 실행하고 어떤 결과를 공유하는지에 대한 현재형 사용법입니다. 전체 저장소 점수 하나를 목표로 삼지 않고, 변경 범위와 남은 survivor의 판단을 PR 계약으로 관리합니다.
>
> `mutmut apply`는 선택한 mutant를 원본 파일에 기록하는 명령입니다. 자동 실행에는 넣지 않고, 직접 diff를 검토할 수 있는 clean 또는 commit된 worktree에서만 사용합니다.

### 35:00-36:00 PR에서 함께 볼 네 질문

1. 이번 변경이 지켜야 하는 비즈니스 규칙은 무엇인가?
2. 어떤 production 파일과 어떤 일반 테스트를 mutation 범위로 실행했는가?
3. `Survived` 또는 `NoCoverage`가 남았다면 왜 남았는가?
4. 수용하거나 제외한 결과가 있다면 그 이유는 어디에 기록했는가?

```text
Business rule
- 마감 당일(daysRemaining == 0)에도 참여 가능

Mutation scope
- FE: 변경 TS policy + 관련 Vitest / StrykerJS
- BE: 변경 Python policy + 관련 pytest / Mutmut(WSL·Linux) 또는 Cosmic Ray

Result and decision
- Survived 1: 0.01 정상 입력 누락으로 판단, 테스트 보강
- Accepted or ignored: 없음
```

> FE와 BE 결과가 다르면 점수를 평균내지 않습니다. API 계약과 기대 결과가 서로 같은지부터 확인합니다.

---

## 36:00-38:00 한계와 결론

### 화면

Notion 마지막 페이지에 `확인하는 것`, `확인하지 못하는 것`, `결론` 세 구역만 둔다.

### 확인하는 것

- 선택한 작은 코드 변경을 현재 테스트가 발견하는가?
- 어떤 경계, 조건 조합, 입력 계약이 빠졌는가?
- AI가 만든 테스트가 최소한 해당 fault를 구분하는가?

### 이것만으로 확인하지 못하는 것

- 선택하지 않은 모든 실제 장애
- API·DB·브라우저·네트워크 통합 동작 전체
- 요구사항 자체가 올바른지 여부
- 등가 변이를 포함한 모든 survivor의 자동 판정

### 말할 내용

> Mutation Testing은 테스트가 완벽하다는 인증서가 아닙니다. 선택한 작은 잘못에 대해 현재 테스트가 민감한지 확인하는 검증 장치입니다.
>
> 오늘 배송 예제에서 가져가야 할 것은 배송 코드가 아니라 네 가지 테스트 설계입니다. 정확한 경계값, OR 결정표, AND 상태표, 입력 계약입니다.
>
> 프론트 개발자는 Vitest 뒤에서 StrykerJS를 사용하고, 백엔드 개발자는 같은 pytest 뒤에서 환경과 목적에 따라 Mutmut 또는 Cosmic Ray를 사용할 수 있습니다. 각 팀은 자기 코드와 테스트를 계속 소유합니다. 함께 공유할 것은 우리가 막아야 할 위험과 survivor를 판단하는 기준입니다.

### 최종 문장

> 품질의 기준은 테스트를 몇 개 만들었는가가 아니라, 우리가 걱정하는 잘못을 그 테스트가 실제로 구분하는가입니다. 테스트는 각 팀이 관리하고, 그 판단 기준은 함께 관리하겠습니다.

여기서 발표를 끝내고 질문을 받는다.

---

## 38:00-40:00 질문 또는 시간 보정

- 질문은 최대 두 개만 받는다.
- 질문이 길어지면 `세부 설정은 뒤의 문서와 저장소에서 이어서 보겠습니다`라고 정리한다.
- 앞 구간이 2분 늦었다면 별도 질문 없이 40분에 끝낸다.
- 질문이 없으면 다음 한 문장으로 마무리하고 38분에 끝내도 된다.

> 현재 업무에 적용할 때는 FE와 BE가 변경한 핵심 규칙과 관련 unit test를 각자 Mutation Testing하고, PR에서는 도구 점수 대신 범위와 survivor 판단을 함께 확인합니다.

---

# 발표 운영 메모

## 절대 라이브로 하지 않을 것

- `npm run mutation:all`
- 전체 Cosmic Ray session 재생성
- Mutmut WSL 환경 생성과 전체 실행
- `npm ci`, `uv sync` 같은 의존성 설치
- 실제 회사 저장소의 현재 실패 테스트 해결
- AI에게 즉석에서 테스트를 생성하게 하고 결과를 기다리는 작업

이 작업들은 실행 시간이 변하고 네트워크·캐시 상태의 영향을 받는다. 발표에서는 미리 실행한 실제 결과를 사용하고, 사람의 판단 과정과 survivor 해석을 시연한다.

## 라이브로 해도 되는 것

- 브라우저에서 단계, 입력, 조건을 클릭하는 작업
- 이미 실행해 둔 일반 테스트 결과를 보여 주는 작업
- IDE에서 파일 트리를 펼치는 작업
- 시간이 충분할 때 `npm run test:stage1` 하나를 실행하는 작업

일반 테스트를 즉석 실행하더라도 20초 안에 결과가 나오지 않으면 기다리지 말고 미리 실행한 탭으로 이동한다.

## 5분 이상 늦을 때 축약 순서

1. 외부 근거의 상세 수치를 생략하고 1분으로 줄인다.
2. OR·AND·입력 계약은 각 40초씩 결과만 보여 준다.
3. Cosmic Ray의 baseline·init·exec 설명을 한 문장으로 줄인다.
4. 회사 예제의 파일 경로를 읽지 않고 구조 그림만 보여 준다.
5. 질문 시간을 사용하지 않는다.

다음 내용은 늦어도 생략하지 않는다.

- 발표의 핵심 질문
- `>=`에서 `>`로 바뀌는 경계값 실습
- 테스트 소유권 분리와 품질 기준 공유
- score를 팀 간 비교하지 않는다는 설명
- 최종 결론

## 브라우저 장애 시 대체 순서

1. 새로고침을 한 번만 한다.
2. 해결되지 않으면 Notion에 준비한 1단계·2단계 캡처를 보여 준다.
3. `49,000`, `60,000`, `50,000` 결과를 말로 설명한다.
4. 나머지 단계는 결과 표 `20 → 40 → 60 → 80 → 100%`로 설명한다.
5. 브라우저를 고치느라 발표 시간을 사용하지 않는다.

## 질문 대응 원칙

도구 기능을 모르면 추측하지 않고 `현재 데모에서 확인한 범위`와 `추가 확인이 필요한 범위`를 나눠 답한다. score 숫자 질문에는 항상 mutation 범위와 분모를 먼저 설명한다.

---

# 예상 질문과 답변

## “일반 테스트와 무엇이 다른가요?”

일반 테스트는 원래 코드가 기대 결과를 내는지 확인한다. Mutation Testing은 작은 잘못을 넣었을 때 같은 테스트가 그 차이를 발견하는지 확인해 테스트 자체의 판별력을 평가한다.

## “코드 커버리지와 무엇이 다른가요?”

커버리지는 코드가 실행됐는지 보여 준다. Mutation Testing은 실행된 코드의 동작이 바뀌었을 때 assertion이 차이를 발견하는지 확인한다. 실행됐지만 차이를 못 잡으면 `Survived`다.

## “Mutmut나 Cosmic Ray와 pytest를 같이 쓸 수 있나요?”

가능하다. Mutmut는 pytest를 직접 실행하고, Cosmic Ray는 설정의 `test-command`에 이 프로젝트처럼 `uv run python -m pytest ... -q -x`를 넣는다. FastAPI 테스트가 pytest로 작성돼 있다면 애플리케이션 코드를 다시 작성하는 것이 아니라 같은 suite를 반복 실행하는 구조다.

## “Mutmut가 Cosmic Ray보다 더 대중적인가요?”

공개 GitHub·PyPI 인지도 신호만 보면 Mutmut가 우세하다. 다만 PyPI 다운로드는 CI와 캐시 등의 영향을 받아 실제 사용자나 FastAPI 채택률이 아니므로 `더 널리 보인다`까지만 말할 수 있다. 공식 FastAPI 문서도 특정 mutation 도구를 표준으로 지정하지 않는다.

## “AI 테스트 검증에는 Mutmut가 더 적합한가요?”

둘 다 AI 전용 도구는 아니다. AI가 만든 테스트를 로컬에서 빠르게 보강하는 반복에는 Mutmut의 증분 실행과 `browse`가 편하다. 결과를 session으로 재현하고 보고서나 분산 실행까지 설명할 때는 Cosmic Ray가 강점이 있다. AI 적합성은 브랜드가 아니라 기존 pytest를 반복해 어떤 survivor를 보여 주는가로 판단한다.

## “그렇다면 왜 Cosmic Ray를 Mutmut로 바꾸지 않았나요?”

Mutmut 3.6.0은 `fork`가 필요해 Windows에서는 WSL로 실행해야 한다. 발표의 native Windows 기본 경로는 Cosmic Ray로 유지하되, `run-mutmut-wsl.ps1`이 기본 배송과 회사 형식 BE를 모두 실제 실행한다. 회사 예제도 native Cosmic Ray 18/18과 WSL Mutmut 9/9 경로를 함께 제공한다. 선택은 전면 교체가 아니라 환경과 결과 형태에 따른 분리다.

## “Mutmut 9/9와 Cosmic Ray 29/29 또는 18/18 중 무엇이 더 좋은가요?”

그렇게 비교할 수 없다. Mutmut v3는 함수 내부만 변이하고 두 도구의 operator와 대상 선정 방식도 다르다. Shipping의 9/9 대 29/29뿐 아니라 같은 회사 형식 코드의 9/9 대 18/18도 각자 선택한 범위에서 survivor가 없다는 뜻이지, 탐지력이나 도구 우열의 공통 분모가 아니다.

## “프론트엔드는 어떤 도구를 사용하나요?”

JS/TS와 Vitest에는 StrykerJS를 사용한다. Python 도구 둘 중 하나를 프론트에 억지로 맞추지 않는다. FE와 BE는 각자 언어의 도구와 테스트를 소유하고 API 계약과 위험 시나리오만 함께 리뷰한다.

## “모든 PR에서 전체 저장소를 돌리나요?”

아니다. 현재 개발자가 변경한 빠른 policy, service, util과 관련 unit test를 대상으로 실행한다. 넓은 실행이 필요하면 별도 작업으로 돌리되, PR에서는 전체 저장소의 단일 점수보다 변경 범위와 survivor 판단을 기록한다.

## “Mutation score 100%면 테스트가 완벽한가요?”

아니다. 선택하고 실행한 변이를 모두 잡았다는 뜻이다. 선택하지 않은 실제 결함, 등가 변이, API·DB·브라우저 통합 문제까지 보장하지 않는다.

## “Survived면 무조건 테스트를 추가하나요?”

아니다. 테스트 누락인지, 요구사항이 불명확한지, 정상 코드와 결과가 같은 등가 변이인지, 현재 범위 밖인지 분류한다. 테스트를 추가하거나 제외할 때 이유를 기록한다.

## “AI는 정확히 어디에 사용하나요?”

사람이 규칙과 기대 결과를 정의한 뒤 AI가 경계값, 조건 조합, invalid input 테스트 후보를 만든다. Mutation Testing으로 후보의 판별력을 확인하고, survivor와 assertion의 최종 판단은 사람이 한다.

## “Meta도 StrykerJS, Mutmut, Cosmic Ray 중 하나를 썼나요?”

아니다. Meta 사례는 자체 시스템 ACH다. 공통점은 기존 테스트가 놓친 fault를 만들고, 그것을 잡는 테스트를 생성한 뒤 일반 코드 리뷰와 CI에 연결했다는 방법론이다.

## “Ignored 32는 실패를 숨긴 것 아닌가요?”

아니다. 발표에서 네 비즈니스 위험에 집중하기 위해 Stryker의 disable/restore 주석으로 범위를 명시했다. 실제 적용에서도 제외 범위와 이유를 설정과 PR에서 검토해야 한다.

## “왜 Python 집중 결과는 4개인데 전체는 29개인가요?”

4개는 네 테스트 설계를 빠르게 설명하기 위해 직접 고른 비즈니스 변이다. 29개는 Cosmic Ray가 배송 모듈 전체에서 찾은 변이다. 목적과 분모가 다른 별도 결과다.

## “실제 FE와 BE가 같은 규칙을 각각 구현해야 하나요?”

아니다. 배송 데모의 중복은 두 언어 도구를 비교하기 위한 교육용 구성이다. 실제로 최종 판정은 소유 계층에 두고, 다른 계층은 API 계약과 자기 책임 범위의 상태·표시·오류 흐름을 테스트한다.

---

# 발표 전 검증

## 전날 전체 검증: Git Bash

의존성이 이미 설치돼 있다는 기준이다. 설치가 필요하면 전날 네트워크가 되는 곳에서만 처리한다.

```bash
cd /c/Users/gram/tvcf/AI_Mutation_Demo

uv run pytest -q

cd frontend
npm test
npm run lint
npm run build
npm run mutation:all
cd ..

for stage in 1 2 3 4 5; do
  uv run python mutation_demo.py --stage "$stage"
done

uv run python scripts/verify_demo.py --strict

uv run pytest examples/admarket/backend/tests/unittests/core/mutation_demo/admarket_policy_test.py -q

cd examples/admarket/frontend
npm test
npm run mutation
```

회사 형식의 StrykerJS, Cosmic Ray, Mutmut를 한 번에 확인하거나 두 Python Mutmut 대상을 함께 확인할 때는 PowerShell에서 다음 중 필요한 명령을 실행한다. WSL의 Linux 배포판이 준비돼 있어야 하며, 최초 실행은 가상환경 설치 때문에 발표 직전에 하지 않는다.

```powershell
cd C:\Users\gram\tvcf\AI_Mutation_Demo

# 회사 형식 FE·BE 전체: native 기본 검증 + WSL Mutmut 포함
.\examples\admarket\run-example.ps1 -IncludeMutmut

# Mutmut만 기본 배송과 회사 형식 BE에 연속 실행
.\run-mutmut-wsl.ps1 -Target All
```

전체 Cosmic Ray session과 회사 BE mutation report를 새로 만들 필요가 있을 때만 별도 실행한다. 발표 직전에는 실행하지 않는다.

## 당일 실행: Git Bash

```bash
cd /c/Users/gram/tvcf/AI_Mutation_Demo/frontend
npm run dev -- --host 127.0.0.1 --port 4173
```

브라우저에서 `http://127.0.0.1:4173`을 연다.

### 당일 3분 점검

- 오른쪽 위 결과 출처가 `발표용 예시 데이터`가 아니라 `실제 JSON 리포트`인지 확인한다.
- 1~5단계 Stryker 결과가 `20 → 40 → 60 → 80 → 100%`인지 확인한다.
- Python 집중 결과가 `0/4 → 1/4 → 2/4 → 3/4 → 4/4`인지 확인한다.
- 경계 탭에서 `49,000`, `50,000`, `60,000` 버튼이 동작하는지 확인한다.
- OR, AND, 입력 계약 탭이 정상 전환되는지 확인한다.
- `DETECTED BY`에 실제 테스트 이름이 표시되는지 확인한다.
- 노트북 충전, 화면 배율, 알림 차단, 브라우저 확대 비율을 확인한다.

## 현재 저장소에서 검증된 기준값

- Root Python: 42 tests passed
- Root frontend: 28 tests passed
- Root frontend lint/build: passed
- Stryker staged reports: 20%, 40%, 60%, 80%, 100%
- Python focused reports: 0/4, 1/4, 2/4, 3/4, 4/4
- Mutmut 3.6.0 shipping comparison on WSL: 9/9 Killed
- Full Cosmic Ray shipping session: 29/29 Killed
- Company-format frontend: Vitest 18 passed, StrykerJS 21/21 Killed
- Company-format backend: pytest 18 passed, Cosmic Ray 18/18 Killed
- Company-format backend on WSL: same pytest 18 passed, Mutmut 9/9 Killed

이 값은 서로 다른 mutation 범위의 검증값이며 팀이나 도구의 성능 비교값이 아니다. 특히 Shipping의 Mutmut 9와 Cosmic Ray 29뿐 아니라 회사 형식의 Mutmut 9와 Cosmic Ray 18도 operator와 대상 범위가 달라 직접 비교하지 않는다.

---

# 관련 문서

- 프로젝트 실행과 구조: [README.md](./README.md)
- 다섯 단계의 기준 계약: [docs/testing/mutation-stages.md](./docs/testing/mutation-stages.md)
- Python Mutation 도구 선택 근거: [docs/testing/python-mutator-decision.md](./docs/testing/python-mutator-decision.md)
- 회사 FE·BE 작업 흐름: [docs/company-workflows.md](./docs/company-workflows.md)
- 외부 근거와 과장 방지 문구: [docs/research-evidence.md](./docs/research-evidence.md)
- 회사 형식 합성 예제: [examples/admarket/README.md](./examples/admarket/README.md)
