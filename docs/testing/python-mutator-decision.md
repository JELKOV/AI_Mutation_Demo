# Python Mutation 도구 선택 기록

- Status: Active
- Decision: Cosmic Ray 유지 + Mutmut 3.6.0 WSL 비교 경로 추가
- Verified: 2026-07-14

## 결론

Cosmic Ray를 Mutmut로 전면 교체하지 않는다. 이 프로젝트는 같은 pytest 테스트를 다음 두 방식으로 실제 실행한다.

- **Mutmut**: Linux/WSL에서 개발자가 survivor를 하나씩 확인하고 테스트를 보강하는 짧은 반복
- **Cosmic Ray**: native Windows 발표, 명시적인 SQLite session·HTML 결과·분산 실행을 설명하는 재현 가능한 batch

프론트엔드는 계속 Vitest + StrykerJS를 사용한다. 백엔드는 pytest 테스트를 새로 작성하는 것이 아니라, 변경 환경과 필요한 결과 형태에 따라 Mutmut 또는 Cosmic Ray가 같은 테스트를 반복 실행하게 한다.

둘 중 어느 것도 AI 도구는 아니다. AI가 작성한 코드나 테스트가 의도적인 작은 결함을 구분하는지 확인하는 결정론적 검증 도구다.

## “더 대중적인가?”를 판단한 근거

2026-07-14 공개 지표 snapshot은 Mutmut 쪽 관심도가 더 크다는 신호를 보인다.

| 공개 지표 | Mutmut | Cosmic Ray |
|---|---:|---:|
| GitHub stars | 1,346 | 642 |
| GitHub forks | 158 | 71 |
| PyPIStats 다운로드 · mirror 제외 · 2026-06-13~07-12 | 2,486,617 | 312,044 |

출처: [Mutmut GitHub](https://github.com/boxed/mutmut), [Cosmic Ray GitHub](https://github.com/sixty-north/cosmic-ray), [Mutmut PyPIStats](https://pypistats.org/packages/mutmut), [Cosmic Ray PyPIStats](https://pypistats.org/packages/cosmic-ray)

이 수치로 “FastAPI에서 Mutmut를 8배 더 많이 쓴다”거나 “Mutmut의 품질이 더 높다”고 말하지 않는다. PyPI 다운로드에는 CI, cache, bot, mirror 같은 자동 트래픽이 섞일 수 있어 실제 사용자 수가 아니다. [PyPA의 다운로드 통계 주의사항](https://packaging.python.org/en/latest/guides/analyzing-pypi-package-downloads/)

안전한 발표 표현은 다음과 같다.

> 공개 인지도 신호는 Mutmut가 더 크다. 다만 FastAPI 실제 채택률이나 도구 품질 순위로 해석할 수는 없다.

## FastAPI와 pytest의 정확한 관계

[FastAPI 공식 testing 문서](https://fastapi.tiangolo.com/tutorial/testing/)는 pytest, `TestClient`, async test를 설명하지만 특정 mutation 도구를 표준으로 지정하지 않는다. FastAPI 공식 저장소에서도 Mutmut나 Cosmic Ray를 공식 도구로 채택했다는 근거를 찾지 못했다.

두 도구가 FastAPI에 연결되는 이유는 프레임워크 이름이 아니라 기존 pytest suite다.

- Mutmut는 pytest를 직접 실행하고 관련 테스트 선택을 최적화한다.
- Cosmic Ray는 `test-command`에 원하는 pytest 명령을 넣는다.
- 권한 정책, 상태 전이, 기간·금액 경계, service 분기 같은 빠르고 결정적인 unit test가 우선 대상이다.
- router startup, DB, Redis, 외부 gateway, 전체 E2E를 모든 mutant마다 실행하는 구성은 피한다.

## 현재 버전의 차이

| 기준 | Mutmut 3.6.0 | Cosmic Ray 8.4.6 |
|---|---|---|
| 최신 배포 확인 | 2026-06-06 | 2026-04-02 |
| Python | 3.10+ | 3.9+ |
| 테스트 연결 | pytest 전용 | 임의의 `test-command`; pytest 사용 가능 |
| 개발자 피드백 | 증분 cache, 관련 테스트 자동 선택, 병렬 fork, `browse` TUI | `baseline → init → exec → cr-report`, HTML |
| 결과 저장 | `mutants/`, CI JSON | SQLite session, dump/report, HTML |
| Windows | native 실행 불가, WSL 필요 | 이 저장소에서 native Windows 실행 검증 |
| 분산 실행 | 공식 HTTP worker 방식 없음 | HTTP distributor와 worker별 코드 복사본 |
| 대상 범위 주의 | v3는 함수 내부 코드만 변이 | operator와 탐색 범위가 Mutmut와 다름 |

공식 자료: [Mutmut 3.6.0](https://pypi.org/project/mutmut/), [Mutmut 사용법](https://mutmut.readthedocs.io/en/latest/), [Cosmic Ray 8.4.6](https://pypi.org/project/cosmic-ray/), [Cosmic Ray 기본 실습](https://cosmic-ray.readthedocs.io/en/latest/tutorials/intro/index.html), [Cosmic Ray 분산 실습](https://cosmic-ray.readthedocs.io/en/latest/tutorials/distributed/index.html)

두 프로젝트 모두 2026년에 배포가 있으므로 Cosmic Ray를 방치된 도구라고 설명하지 않는다.

## 인터넷의 Mutmut 소개에서 바로잡은 내용

- 설치와 `mutmut run`, `mutmut results`는 현재도 유효하다.
- 현재 설정은 `mutmut.cfg`가 아니라 `pyproject.toml`의 `[tool.mutmut]` 또는 `setup.cfg`의 `[mutmut]`이다.
- Mutmut 3.6.0은 임의의 `test-command`가 아니라 pytest 선택 인자를 설정한다.
- `mutmut html`은 현재 CLI에 없다. 개발자 탐색은 `mutmut browse`, CI 통계는 `mutmut export-cicd-stats`를 쓴다.
- `mutmut apply`는 선택한 mutant를 원본 파일에 기록한다. 자동 스크립트에는 넣지 않고 commit된 worktree에서 diff를 직접 검토할 때만 사용한다.
- 생존 변이가 있으면 무조건 테스트를 추가하지 않는다. 의미 있는 결함이면 테스트 보강, 불필요한 코드면 삭제·리팩터링, 동등 변이면 판단 근거 기록이 맞다.
- “테스트의 진짜 품질”보다는 “테스트가 의도적인 동작 변경을 구별하는 능력”이라고 설명한다.
- Mutatest의 마지막 PyPI 배포는 2022년이므로 현재 신규 실습의 주 도구로 선택하지 않았다. [Mutatest PyPI](https://pypi.org/project/mutatest/)

## 이 저장소에서 검증한 실행 경로

```powershell
# 기본 배송 예제만 · 기본값
.\run-mutmut-wsl.ps1

# 회사 디렉터리 형식의 합성 backend만
.\run-mutmut-wsl.ps1 -Target AdMarket

# 두 Mutmut 예제를 각각의 설정·cache로 실행
.\run-mutmut-wsl.ps1 -Target All

# 회사 형식 FE/BE 전체 + 선택적인 WSL Mutmut 비교
.\examples\admarket\run-example.ps1 -IncludeMutmut
```

실측 결과:

| 예제 | 일반 테스트 | Mutmut | Cosmic Ray |
|---|---:|---:|---:|
| 기본 배송 | 전체 pytest 통과 | 9/9 Killed | 29/29 Killed |
| 회사 형식 backend | pytest 18 passed | 9/9 Killed | 18/18 Killed |

`9`, `18`, `29`를 도구 성능 순위로 비교하지 않는다. 두 도구는 mutation operator, 함수 밖 코드 처리, 대상 탐색 방식이 달라 공통 분모가 아니다. 각 수치는 해당 도구가 선택한 범위에서 survivor가 없고 실행 계약이 재현됐다는 의미다.

## 현재 회사 개발자가 선택하는 방식

이것은 조직의 단계적 도입안이 아니라 지금 변경 작업에서의 선택 기준이다.

- FE 개발자: 변경한 순수 TS/JS 규칙 + 관련 Vitest에 StrykerJS
- BE 개발자 · Linux/WSL: 변경한 Python policy/service + 관련 pytest에 Mutmut
- BE 개발자 · native Windows 또는 session 증거 필요: 같은 Python 범위와 pytest에 Cosmic Ray
- FE/BE 공동 리뷰: 점수 비교가 아니라 비즈니스 위험, 실행 범위, survivor 판단과 수용 근거 공유

실제 회사 저장소에 세 mutation 도구가 이미 설정돼 있다고 주장하지 않는다. `examples/admarket/`는 실제 production 코드를 수정하지 않고, 회사 디렉터리 형식으로 설정과 실행 단위를 옮기는 독립 합성 예제다.
