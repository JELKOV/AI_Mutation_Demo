# AI 테스트 품질 검증 도구

이 프로젝트는 주문 서비스를 만드는 시스템이 아니다. **AI가 작성한 테스트가 실제 코드 오류를 발견할 수 있는지 확인하는 발표용 Mutation Testing 실습 도구**다.

## 발표 주제

> **AI가 만든 테스트, 위험한 상태까지 구분할 수 있을까?**  
> Mutation Testing으로 프론트엔드와 백엔드 테스트 검증하기

테스트가 모두 통과해도 경계값, 조건 조합, 상태 조합, 오류 입력을 놓칠 수 있다. 이 프로젝트는 제품 코드의 핵심 연산자를 의도적으로 바꾸고 같은 테스트를 다시 실행해 테스트의 결함 탐지력을 확인한다.

## 네 가지 결함

| 사례 | 정상 코드 | 변이 코드 | 놓치는 위험 |
|---|---|---|---|
| 무료 배송 경계 | `total >= 50_000` | `total > 50_000` | 정확히 50,000원인 주문 |
| VIP 익일 배송 | `vip || highAmount` | `vip && highAmount` | 조건 하나만 충족한 고객 |
| 주문 확정 | `paid && inStock` | `paid || inStock` | 미결제 또는 품절 주문 확정 |
| 입력 검증 | `notFinite || negative` | `notFinite && negative` | 음수·NaN 요청 처리 |

기본 테스트는 행복 경로만 확인한다. StrykerJS 결과는 **20%**, `Killed 1 / Survived 3 / No coverage 1`이다. 위험 기반 테스트 7개를 추가하면 **100%**, `Killed 5`가 된다.

## 빠른 시작

필요한 환경은 `uv`, Python 3.13, Node.js 20 이상이다. 최신 StrykerJS 하위 의존성과의 호환성을 위해 Node.js 22 LTS를 권장한다.

```powershell
cd C:\Users\gram\tvcf\AI_Mutation_Demo
powershell -ExecutionPolicy Bypass -File .\setup.ps1
powershell -ExecutionPolicy Bypass -File .\demo.ps1
powershell -ExecutionPolicy Bypass -File .\start-presentation.ps1
```

발표 화면은 `http://127.0.0.1:4173`에서 열린다.

## 발표 화면

상단에서 네 결함 시나리오를 선택할 수 있다. 왼쪽에서는 금액, VIP 여부, 결제·재고 상태, 비정상 입력을 직접 바꾼다. 오른쪽은 실제 Stryker JSON 리포트에서 전체 점수와 선택한 변이 상태를 읽는다.

- `KILLED`: 테스트가 변경된 동작을 발견
- `SURVIVED`: 코드는 실행됐지만 테스트가 차이를 놓침
- `NO COVERAGE`: 해당 코드가 테스트에서 실행되지 않음

## 실행 결과

| 영역 | 도구 | 기본 테스트 | 위험 기반 테스트 추가 |
|---|---|---:|---:|
| React / JavaScript | Vitest + StrykerJS | 20%, 3 Survived, 1 No coverage | 100%, 5 Killed |
| Python | pytest + Cosmic Ray | 4 Survived | 4 Killed |

## 개별 명령어

```powershell
# Python과 JavaScript 전체 비교 및 리포트 생성
.\demo.ps1

# React 일반 테스트
cd frontend
npm test

# StrykerJS 기본/강화 비교
npm run mutation:basic
npm run mutation:hardened

# Python Cosmic Ray 기본/강화 비교
cd ..
uv run python mutation_demo.py
uv run python mutation_demo.py --hardened
```

## 프로젝트 구조

```text
AI_Mutation_Demo/
|-- frontend/
|   |-- src/App.jsx
|   |-- src/scenarios.js
|   |-- src/domain/shipping.js
|   |-- tests/shipping.basic.test.js
|   |-- tests/shipping.risk.test.js
|   |-- stryker.basic.config.mjs
|   `-- stryker.hardened.config.mjs
|-- src/shipping.py
|-- tests/test_shipping_basic.py
|-- tests/test_shipping_risks.py
|-- mutation_demo.py
|-- mutation_demo.toml
|-- setup.ps1
|-- demo.ps1
|-- start-presentation.ps1
`-- PRESENTATION.md
```

상세 발표 순서와 멘트는 [PRESENTATION.md](./PRESENTATION.md)에 있다. StrykerJS 설정은 [공식 시작 문서](https://stryker-mutator.io/docs/stryker-js/getting-started/)와 [Vitest runner 문서](https://stryker-mutator.io/docs/stryker-js/vitest-runner/)를 기준으로 구성했다.
