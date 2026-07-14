# AI 생성 테스트와 Mutation Testing 근거 노트

- Status: Active
- Authority: 발표에서 사용하는 외부 근거의 표현 기준
- Verified: 2026-07-14

## 목적

외부 연구가 실제로 확인한 범위와 이 저장소가 보여 주는 내용을 분리한다. 연구 수치를 AdMarket 코드베이스의 예상 점수로 사용하지 않고, 특정 도구의 우수성을 입증한 자료로 확대하지 않는다.

## Microsoft Precise Debugging Benchmark

- 자료: [Precise Debugging Benchmark: Is Your Model Debugging or Regenerating?](https://www.microsoft.com/en-us/research/publication/precise-debugging-benchmark-is-your-model-debugging-or-regenerating/)
- 공개: 2026년 4월
- 확인된 예: GPT-5.1-Codex unit score 76.1%, edit precision 39.7%; DeepSeek-V3.2-Thinking unit score 79.0%, edit precision 45.0%
- 안전한 표현: “테스트를 통과한 수정이라도 필요한 부분만 정밀하게 고친 것은 아닐 수 있다.”

45.0%는 사례 성공률이 아니라 edit-level precision이다. 발표에서는 “45% 이하”라고 말하고 “정확히 수정한 사례가 45% 미만”이라고 단정하지 않는다.

이 연구는 Mutation Testing 자체를 평가한 연구가 아니다. 기존 테스트 통과만으로 AI 수정의 정밀성을 보장할 수 없다는 문제 제기에 사용한다.

## SWE-Mutation

- 자료: [SWE-Mutation: Can LLMs Generate Reliable Test Suites in Software Engineering?](https://aclanthology.org/2026.findings-acl.1976/)
- 공개: Findings of ACL 2026
- 범위: 원본 800개에서 만든 변이 2,636개와 7개 모델
- 안전한 표현: “테스트가 생성되고 실행됐다는 사실보다 현실적인 결함을 실제로 구분하는지 확인해야 한다.”

논문이 보고한 모델별 지표를 사내 예상 mutation score로 사용하지 않는다. 저장소와 언어, agent, mutant 생성 방식이 다르기 때문이다.

## Meta의 Mutation-Guided Test Generation

- 자료: [Mutation-Guided LLM-based Test Generation at Meta](https://arxiv.org/abs/2501.12862)
- 공개: 2025년 1월
- 확인된 범위: 7개 플랫폼의 Android Kotlin 클래스, Messenger와 WhatsApp test-a-thon
- 안전한 표현: “중요한 fault를 선택하고 이를 발견하는 테스트를 생성해 일반 diff·CI·리뷰 흐름으로 연결한 산업 사례가 있다.”

Meta 전체 제품에 전면 배포됐다고 확대하지 않는다. 또한 이 연구가 이 저장소의 StrykerJS 또는 Mutmut를 평가하거나 채택했다는 뜻도 아니다.

## Gartner 웨비나

- 자료: [Use AI Mutation Testing to Improve Software Quality](https://www.gartner.com/en/webinar/830638/1839333-use-ai-mutation-testing-to-improve-software-quality)
- 형식: 2026년 4월 녹화 웨비나
- 안전한 표현: “AI 생성 unit test hardening을 기존 PR 품질 흐름에 연결하는 주제가 실무 도입 의제로 다뤄지고 있다.”

독립적인 성능 실험 논문이 아니므로 앞의 실증 연구와 같은 수준의 효과 근거로 섞지 않는다.

## 연구에서 AdMarket 실습으로 연결하는 논리

```text
AI가 만든 코드와 테스트가 기존 baseline을 통과
                    ↓
통과만으로 작은 결함의 구분력을 보장할 수 없음
                    ↓
AdMarket 핵심 정책에 작은 mutant를 주입
                    ↓
경계값·결정표·상태표·입력 계약 테스트로 탐지
                    ↓
Survived와 미실행 결과를 사람이 분류
                    ↓
테스트·요구사항·PR 근거 보강
```

이 저장소는 연구 결과를 재현하는 벤치마크가 아니다. 공고 마감, 회사 권한, 계약 동의, 예산 검증이라는 네 정책을 통해 Mutation Testing의 피드백 구조와 FE·BE 협업 방식을 보여 주는 실행형 데모다.

## 발표에서 피할 표현

- “AI 테스트는 대부분 쓸모없다.”
- “Mutation score가 테스트의 절대 품질 점수다.”
- “100%면 실제 장애를 모두 막는다.”
- “특정 연구가 이 저장소의 도구 조합을 검증했다.”
- “FE와 BE 점수를 비교해 더 좋은 팀을 판단할 수 있다.”

## 발표에서 사용할 결론

> AI가 테스트 후보를 빠르게 넓힐 수는 있지만, 무엇이 올바른 동작인지는 사람이 정합니다. Mutation Testing은 그 테스트가 선택한 작은 잘못을 실제로 구분하는지 확인하는 추가 검증입니다.
