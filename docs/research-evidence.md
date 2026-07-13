# AI 디버깅과 Mutation Testing 근거 노트

- Status: Active
- Authority: 발표에서 사용하는 외부 근거의 표현 기준
- Verified: 2026-07-14

## 이 문서의 목적

발표에서 연구 결과를 과장하지 않고, 각 자료가 실제로 말한 범위와 이번 실습이 보여 주는 내용을 분리한다. 아래의 수치와 표현은 공식 논문·기관 페이지를 기준으로 확인했다.

## 1. Microsoft Precise Debugging Benchmark

- 공식 자료: [Precise Debugging Benchmark: Is Your Model Debugging or Regenerating?](https://www.microsoft.com/en-us/research/publication/precise-debugging-benchmark-is-your-model-debugging-or-regenerating/)
- 공개 시점: 2026년 4월
- 확인된 결과: GPT-5.1-Codex는 unit score 76.1%와 edit precision 39.7%, DeepSeek-V3.2-Thinking은 각각 79.0%와 45.0%였다.
- 안전한 발표 표현: “테스트를 통과한 수정이라도 필요한 부분만 정밀하게 고친 것은 아닐 수 있다.”
- 주의할 표현: “정확히 수정한 사례가 45% 미만이다”라고 단정하지 않는다. 45%는 사례 성공률이 아니라, 모델이 만든 수정 중 필요한 수정이 차지하는 정도를 보는 edit-level precision이다. DeepSeek 결과가 정확히 45.0%이므로 발표에서는 “45% 이하”라고 말한다.

이 결과가 Mutation Testing을 직접 평가한 것은 아니다. 다만 테스트 통과 여부만으로 AI 수정의 정밀성을 보증할 수 없다는 문제를 보여 준다. 이번 실습에서는 정상 테스트 통과를 먼저 확인한 뒤, 의도적인 작은 결함을 테스트가 구분하는지 별도로 확인한다.

## 2. SWE-Mutation

- 공식 자료: [SWE-Mutation: Can LLMs Generate Reliable Test Suites in Software Engineering?](https://aclanthology.org/2026.findings-acl.1976/)
- 공개 시점: Findings of ACL 2026, 2026년 7월
- 데이터: 원본 800개에서 만든 변이 2,636개와 7개 LLM을 평가했다. 주 데이터는 Python이며, 다국어 subset은 9개 언어를 다룬다. Python까지 서로 다른 언어로 합치면 전체 범위는 10개 언어다.
- 확인된 결과: 논문 초록은 LLM 생성 테스트가 피상적이며 결함을 구분하는 힘이 부족한 경향을 보고한다. 한 평가 조건인 DeepSeek-V3.1 + Mini-Swe-Agent에서는 형식상 유효한 테스트 생성 Pass@1이 88.20%였지만, 원래 버그를 재현하고 수정 코드에서 통과한 VRR은 10.20%, 기존 테스트가 놓친 변이를 새로 탐지한 RDR은 36.15%였다. 단순 rule-based mutant의 평균 탐지율 71.04%는 더 현실적인 agentic semantic mutant에서 39.81%로 낮아졌다.
- 안전한 발표 표현: “테스트가 생성됐다는 사실보다, 현실적인 결함을 실제로 구분하는지를 검증해야 한다.”

이 논문 수치를 우리 코드베이스의 예상 점수로 사용하지 않는다. 여러 언어·모델을 대상으로 한 벤치마크 결과이며, 우리 조직에서는 변경된 핵심 규칙을 대상으로 별도 기준선을 쌓아야 한다.

## 3. Meta의 Mutation-Guided Test Generation

- 공식 자료: [Mutation-Guided LLM-based Test Generation at Meta](https://arxiv.org/abs/2501.12862)
- 공개 시점: 2025년 1월
- 적용 범위: 7개 Meta 플랫폼의 Android Kotlin 클래스 10,795개에서 9,095개 변이를 만들고 571개 privacy-hardening 테스트를 생성했다.
- 현업 반응: usefulness 검토 191개 중 140개인 73%를 엔지니어가 수용했다. 별도의 privacy relevance 검토 175개 중 63개인 약 36%가 가능성 있거나 명확한 privacy 관련 테스트로 평가됐다.
- 적용 맥락: Messenger와 WhatsApp test-a-thon에서 사용됐다.
- 안전한 발표 표현: “모든 변이를 무작정 실행하기보다, 탐지되지 않은 중요한 결함을 골라 AI가 이를 죽이는 테스트를 보강하는 실무 사례가 있다.”

“Messenger와 WhatsApp 전체 제품에 전면 배포됐다”라고 확대 해석하지 않는다. 논문에 확인되는 범위는 해당 test-a-thon 적용이다.

## 4. Gartner 웨비나

- 공식 자료: [Use AI Mutation Testing to Improve Software Quality](https://www.gartner.com/en/webinar/830638/1839333-use-ai-mutation-testing-to-improve-software-quality)
- 형식과 시점: 2026년 4월 1일 녹화된 45분 온디맨드 웨비나
- 핵심 주제: AI가 만든 단위 테스트를 mutation testing으로 보강하고, mutation-guided hardening을 기존 PR 흐름에 연결하는 방법을 다룬다.
- 안전한 발표 표현: “Mutation Testing이 연구 주제를 넘어 기존 PR 품질 흐름에 연결하는 실무 도입 의제로 다뤄지고 있다.”

Gartner 자료는 독립적인 성능 실험 논문이 아니라 적용 방향을 설명하는 웨비나다. 앞의 실증 연구 결과와 같은 수준의 근거로 섞어 말하지 않는다.

## 연구에서 우리 실습으로 연결하는 논리

```text
AI가 만든 코드/테스트가 기존 테스트를 통과함
              ↓
통과만으로 최소 수정·결함 구분력을 보증할 수 없음
              ↓
회사 핵심 규칙에 작은 결함(mutant)을 하나씩 주입
              ↓
경계값·결정표·상태표·입력 계약 테스트가 이를 탐지하는지 확인
              ↓
Survived/NoCoverage만 사람이 검토하고 테스트 또는 요구사항을 보강
```

이번 저장소의 점수는 위 논문의 결과를 재현하거나 일반화하는 실험이 아니다. root의 배송 규칙은 Mutation Testing의 피드백 구조를 쉽게 체험하는 기본 실습이다. `examples/admarket/`의 공고 마감, 회사 권한, 계약 동의, 예산 검증은 그 설계를 회사 디렉터리 형식으로 옮겨 보는 별도의 합성 예시이며 실제 애드마켓 production 요구사항이나 코드를 사용하지 않는다.

이 연구들은 Mutmut, Cosmic Ray, StrykerJS 중 특정 제품이 AI에 더 적합하다고 비교한 자료도 아니다. 이번 프로젝트의 Python 도구 선택은 연구 수치와 분리해 유지보수 상태, 실행 환경, pytest 반복 경험, session·report·분산 요구를 기준으로 결정했다. 자세한 근거는 [Python Mutation 도구 선택 기록](testing/python-mutator-decision.md)에 있다.
