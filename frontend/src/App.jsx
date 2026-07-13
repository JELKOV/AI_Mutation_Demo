import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  CircleAlert,
  Clipboard,
  Code2,
  Crown,
  ExternalLink,
  FlaskConical,
  Monitor,
  PackageCheck,
  Server,
  ShieldCheck,
  Terminal,
  TriangleAlert,
  Truck,
  XCircle,
} from "lucide-react";

import {
  canConfirmOrder,
  getShippingQuote,
  isInvalidOrderTotal,
  qualifiesForPriorityShipping,
} from "./domain/shipping.js";
import { SCENARIOS, STATUS_META, SUITES } from "./scenarios.js";


const SCENARIO_ICONS = {
  boundary: Truck,
  priority: Crown,
  confirmation: PackageCheck,
  validation: TriangleAlert,
};

const ACTIVE_MUTANT_STATUSES = new Set([
  "Killed",
  "Survived",
  "NoCoverage",
  "Timeout",
]);

const formatWon = (value) => `${new Intl.NumberFormat("ko-KR").format(value)}원`;

const summarizeReport = (report, suite) => {
  if (!report?.files) return suite.fallback;

  const mutants = Object.values(report.files).flatMap((file) => file.mutants ?? []);
  const activeMutants = mutants.filter((mutant) => ACTIVE_MUTANT_STATUSES.has(mutant.status));
  const killed = activeMutants.filter((mutant) => mutant.status === "Killed").length;
  const survived = activeMutants.filter((mutant) => mutant.status === "Survived").length;
  const noCoverage = activeMutants.filter((mutant) => mutant.status === "NoCoverage").length;
  const timeout = activeMutants.filter((mutant) => mutant.status === "Timeout").length;
  const ignored = mutants.filter((mutant) => mutant.status === "Ignored").length;
  const detected = activeMutants.filter(
    (mutant) => mutant.status === "Killed" || mutant.status === "Timeout",
  ).length;
  const covered = detected + survived;
  const testNames = new Map(
    Object.values(report.testFiles ?? {}).flatMap((file) => file.tests ?? []).map(
      (test) => [test.id, test.name],
    ),
  );
  const scenarioResults = Object.fromEntries(
    SCENARIOS.map((scenario) => {
      const mutant = activeMutants.find((candidate) =>
        candidate.replacement?.includes(scenario.reportMatch),
      );
      const namesFor = (testIds = []) => testIds
        .map((testId) => testNames.get(testId))
        .filter(Boolean);
      return [scenario.key, {
        status: mutant?.status ?? suite.fallback.scenarioStatuses[scenario.key],
        evidence: mutant
          ? {
              coveredBy: namesFor(mutant.coveredBy),
              killedBy: namesFor(mutant.killedBy),
            }
          : suite.fallback.scenarioEvidence[scenario.key],
      }];
    }),
  );

  if (activeMutants.length === 0) return suite.fallback;
  const scenarioStatuses = Object.fromEntries(
    Object.entries(scenarioResults).map(([key, value]) => [key, value.status]),
  );
  return {
    source: "report",
    valid: activeMutants.length,
    ignored,
    killed,
    survived,
    noCoverage,
    timeout,
    covered,
    coverage: Math.round((covered / activeMutants.length) * 100),
    score: Math.round((detected / activeMutants.length) * 100),
    businessRisksDetected: Object.values(scenarioStatuses).filter(
      (status) => status === "Killed" || status === "Timeout",
    ).length,
    scenarioStatuses,
    scenarioEvidence: Object.fromEntries(
      Object.entries(scenarioResults).map(([key, value]) => [key, value.evidence]),
    ),
  };
};

function CopyCommandButton({ command }) {
  const [copied, setCopied] = useState(false);

  const copyCommand = async () => {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  return (
    <button
      className="icon-button"
      type="button"
      onClick={copyCommand}
      aria-label="명령어 복사"
      title="명령어 복사"
    >
      {copied ? <Check size={17} /> : <Clipboard size={17} />}
    </button>
  );
}

function ToggleControl({ checked, icon: Icon, label, onChange, onLabel, offLabel }) {
  return (
    <label className="toggle-control">
      <span className="toggle-label"><Icon size={19} /> {label}</span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="switch-track" aria-hidden="true"><span /></span>
      <strong>{checked ? onLabel : offLabel}</strong>
    </label>
  );
}

function App() {
  const [scenarioKey, setScenarioKey] = useState("boundary");
  const [suiteKey, setSuiteKey] = useState("stage1");
  const [reportSummaries, setReportSummaries] = useState({});
  const [boundaryAmount, setBoundaryAmount] = useState(49_000);
  const [priorityAmount, setPriorityAmount] = useState(60_000);
  const [isVip, setIsVip] = useState(true);
  const [paymentCompleted, setPaymentCompleted] = useState(true);
  const [stockAvailable, setStockAvailable] = useState(false);
  const [validationCase, setValidationCase] = useState("negative");

  const suite = SUITES[suiteKey];
  const reportSummary = reportSummaries[suiteKey] ?? suite.fallback;
  const scenario = SCENARIOS.find((candidate) => candidate.key === scenarioKey);
  const ScenarioIcon = SCENARIO_ICONS[scenarioKey];
  const scenarioStatus = reportSummary.scenarioStatuses[scenarioKey];
  const statusMeta = STATUS_META[scenarioStatus] ?? STATUS_META.Survived;
  const scenarioEvidence = reportSummary.scenarioEvidence?.[scenarioKey] ?? {
    coveredBy: [],
    killedBy: [],
  };
  const visibleTests = scenario.tests.filter(
    (testCase) => testCase.introducedAt <= suite.stage
      && (!testCase.removedAfter || suite.stage <= testCase.removedAfter),
  );
  const evidenceNames = scenarioEvidence.killedBy.length > 0
    ? scenarioEvidence.killedBy
    : scenarioEvidence.coveredBy;
  const evidenceLabel = scenarioEvidence.killedBy.length > 0 ? "DETECTED BY" : "COVERED BY";
  const command = suite.command;

  useEffect(() => {
    let active = true;

    fetch(`/reports/stryker-${suite.reportName}.json`)
      .then((response) => (response.ok ? response.json() : null))
      .then((report) => {
        if (active) {
          setReportSummaries((current) => ({
            ...current,
            [suiteKey]: summarizeReport(report, SUITES[suiteKey]),
          }));
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [suite.reportName, suiteKey]);

  const outcome = useMemo(() => {
    if (scenarioKey === "boundary") {
      const quote = getShippingQuote(boundaryAmount);
      return quote.qualifies
        ? {
            tone: "success",
            title: "무료 배송",
            detail: `${formatWon(boundaryAmount)} 주문은 배송 기준을 충족합니다.`,
            value: "true",
          }
        : {
            tone: "warning",
            title: `배송비 ${formatWon(quote.fee)}`,
            detail: `${formatWon(quote.remaining)} 더 담으면 무료 배송입니다.`,
            value: "false",
          };
    }

    if (scenarioKey === "priority") {
      const eligible = qualifiesForPriorityShipping(isVip, priorityAmount);
      return eligible
        ? {
            tone: "success",
            title: "익일 배송 적용",
            detail: `${isVip ? "VIP 회원" : "일반 회원"} · ${formatWon(priorityAmount)} 주문`,
            value: "true",
          }
        : {
            tone: "warning",
            title: "일반 배송 적용",
            detail: "VIP 또는 100,000원 이상 조건이 필요합니다.",
            value: "false",
          };
    }

    if (scenarioKey === "confirmation") {
      const confirmable = canConfirmOrder(paymentCompleted, stockAvailable);
      return confirmable
        ? {
            tone: "success",
            title: "주문 확정 가능",
            detail: "결제와 재고 상태가 모두 준비됐습니다.",
            value: "true",
          }
        : {
            tone: "warning",
            title: "주문 확정 보류",
            detail: `${paymentCompleted ? "결제 완료" : "결제 대기"} · ${stockAvailable ? "재고 있음" : "품절"}`,
            value: "false",
          };
    }

    const orderTotal = validationCase === "negative"
      ? -1_000
      : validationCase === "nan"
        ? Number.NaN
        : 50_000;
    const invalid = isInvalidOrderTotal(orderTotal);
    return invalid
      ? {
          tone: "error",
          title: "입력 오류 차단",
          detail: validationCase === "nan"
            ? "숫자가 아닌 주문 금액을 처리 전에 차단했습니다."
            : "음수 주문 금액을 처리 전에 차단했습니다.",
          value: "error",
        }
      : {
          tone: "success",
          title: "정상 입력",
          detail: `${formatWon(orderTotal)} 주문을 계속 처리할 수 있습니다.`,
          value: "valid",
        };
  }, [
    boundaryAmount,
    isVip,
    paymentCompleted,
    priorityAmount,
    scenarioKey,
    stockAvailable,
    validationCase,
  ]);

  const renderControls = () => {
    if (scenarioKey === "boundary") {
      const meterValue = Math.min((boundaryAmount / 80_000) * 100, 100);
      return (
        <div className="amount-control">
          <label htmlFor="boundary-total">주문 금액</label>
          <div className="amount-input-row">
            <input
              id="boundary-total"
              type="number"
              min="0"
              max="100000"
              step="1000"
              value={boundaryAmount}
              onChange={(event) => setBoundaryAmount(Number(event.target.value) || 0)}
            />
            <span>KRW</span>
          </div>
          <input
            className="amount-slider"
            type="range"
            min="0"
            max="80000"
            step="1000"
            value={Math.min(boundaryAmount, 80_000)}
            onChange={(event) => setBoundaryAmount(Number(event.target.value))}
            aria-label="무료 배송 주문 금액"
            style={{ "--meter-value": `${meterValue}%` }}
          />
          <div className="threshold-scale" aria-hidden="true">
            <span>0원</span><strong>기준 50,000원</strong><span>80,000원</span>
          </div>
          <div className="preset-control" aria-label="주문 금액 빠른 선택">
            {[49_000, 50_000, 60_000].map((amount) => (
              <button
                key={amount}
                type="button"
                className={boundaryAmount === amount ? "active" : ""}
                onClick={() => setBoundaryAmount(amount)}
              >
                {new Intl.NumberFormat("ko-KR").format(amount)}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scenarioKey === "priority") {
      return (
        <div className="scenario-controls">
          <ToggleControl
            checked={isVip}
            icon={Crown}
            label="VIP 회원"
            onChange={setIsVip}
            onLabel="VIP"
            offLabel="일반"
          />
          <div className="compact-amount">
            <span>주문 금액</span>
            <strong>{formatWon(priorityAmount)}</strong>
          </div>
          <div className="preset-control" aria-label="익일 배송 주문 금액">
            {[60_000, 100_000, 120_000].map((amount) => (
              <button
                key={amount}
                type="button"
                className={priorityAmount === amount ? "active" : ""}
                onClick={() => setPriorityAmount(amount)}
              >
                {new Intl.NumberFormat("ko-KR").format(amount)}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scenarioKey === "confirmation") {
      return (
        <div className="scenario-controls binary-stack">
          <ToggleControl
            checked={paymentCompleted}
            icon={ShieldCheck}
            label="결제 상태"
            onChange={setPaymentCompleted}
            onLabel="완료"
            offLabel="대기"
          />
          <ToggleControl
            checked={stockAvailable}
            icon={PackageCheck}
            label="재고 상태"
            onChange={setStockAvailable}
            onLabel="있음"
            offLabel="품절"
          />
        </div>
      );
    }

    return (
      <div className="scenario-controls">
        <div className="validation-label">API 주문 금액</div>
        <div className="validation-presets" role="group" aria-label="검증할 주문 금액">
          {[
            ["negative", "-1,000", "음수"],
            ["nan", "NaN", "숫자 아님"],
            ["valid", "50,000", "정상"],
          ].map(([key, value, label]) => (
            <button
              key={key}
              type="button"
              className={validationCase === key ? "active" : ""}
              onClick={() => setValidationCase(key)}
            >
              <strong>{value}</strong><span>{label}</span>
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true"><FlaskConical size={20} /></span>
          <span>AI 테스트 검증 도구</span>
        </div>
        <div className="stack-labels" aria-label="사용 기술">
          <span><Server size={15} /> Python · Cosmic Ray</span>
          <span><Monitor size={15} /> React · StrykerJS</span>
        </div>
      </header>

      <main>
        <section className="intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">MUTATION TESTING DEMO</p>
            <h1 id="page-title">AI 테스트 품질<br />검증 도구</h1>
          </div>
          <p className="intro-copy">
            제품 코드에 작은 오류를 주입하고, AI가 만든 테스트가
            그 차이를 실제로 발견하는지 확인합니다.
          </p>
        </section>

        <section className="scenario-section" aria-labelledby="scenario-title">
          <div className="scenario-section-heading">
            <span id="scenario-title">검증할 오류 선택</span>
          </div>
          <div className="scenario-tabs" role="tablist" aria-label="결함 시나리오">
            {SCENARIOS.map((item) => {
              const Icon = SCENARIO_ICONS[item.key];
              return (
                <button
                  key={item.key}
                  type="button"
                  role="tab"
                  aria-selected={scenarioKey === item.key}
                  className={scenarioKey === item.key ? "active" : ""}
                  onClick={() => setScenarioKey(item.key)}
                >
                  <Icon size={19} />
                  <span><small>{item.number}</small><strong>{item.navLabel}</strong></span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="lab-grid" aria-label="Mutation Testing 실험">
          <article className="panel order-panel">
            <div className="panel-heading">
              <div>
                <p className="section-index">1 · 오류 재현</p>
                <h2>{scenario.title}</h2>
              </div>
              <ScenarioIcon size={24} aria-hidden="true" />
            </div>
            <p className="rule-copy">{scenario.rule}</p>

            {renderControls()}

            <div className={`scenario-outcome ${outcome.tone}`}>
              <div className="result-icon" aria-hidden="true">
                {outcome.tone === "success"
                  ? <CheckCircle2 size={27} />
                  : outcome.tone === "error"
                    ? <TriangleAlert size={27} />
                    : <CircleAlert size={27} />}
              </div>
              <div>
                <span>정상 코드 판정</span>
                <strong>{outcome.title}</strong>
                <p>{outcome.detail}</p>
              </div>
            </div>

            <div className="rule-line">
              <Code2 size={18} aria-hidden="true" />
              <code>{scenario.original}</code>
              <span>{outcome.value}</span>
            </div>
          </article>

          <article className="panel mutation-panel">
            <div className="panel-heading">
              <div>
                <p className="section-index">2 · 테스트 검증</p>
                <h2>테스트가 오류를 잡았을까?</h2>
              </div>
              <ShieldCheck size={24} aria-hidden="true" />
            </div>

            <div className="suite-switch" role="group" aria-label="테스트 세트">
              {Object.entries(SUITES).map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  className={suiteKey === key ? "active" : ""}
                  onClick={() => setSuiteKey(key)}
                >
                  {value.label}
                </button>
              ))}
            </div>

            <div className="suite-summary">
              <div>
                <span>STEP {suite.stage}</span>
                <strong>{suite.title}</strong>
              </div>
              <p>{suite.description}</p>
              <span className={`report-source ${reportSummary.source}`}>
                {reportSummary.source === "report" ? "실제 JSON 리포트" : "발표용 예시 데이터"}
              </span>
            </div>

            <div className="score-row">
              <div className="score-value">
                <span>선택 변이 Mutation score</span>
                <strong>{reportSummary.score}%</strong>
                <small>{reportSummary.killed + (reportSummary.timeout ?? 0)}/{reportSummary.valid} 탐지</small>
              </div>
              <div className="coverage-value">
                <span>선택 변이 실행률</span>
                <strong>{reportSummary.coverage}%</strong>
                <small>{reportSummary.covered}/{reportSummary.valid} 실행</small>
              </div>
              <div className={`mutation-status ${statusMeta.className}`}>
                {scenarioStatus === "Killed"
                  ? <CheckCircle2 size={18} />
                  : scenarioStatus === "Timeout"
                    ? <TriangleAlert size={18} />
                  : scenarioStatus === "NoCoverage"
                    ? <CircleAlert size={18} />
                    : <XCircle size={18} />}
                <div><strong>{statusMeta.display}</strong><small>{statusMeta.label}</small></div>
              </div>
            </div>

            <div className="report-scope">
              <dl>
                <div><dt>발견</dt><dd>{reportSummary.killed + (reportSummary.timeout ?? 0)}</dd></div>
                <div><dt>놓침</dt><dd>{reportSummary.survived}</dd></div>
                <div><dt>미실행</dt><dd>{reportSummary.noCoverage}</dd></div>
              </dl>
              <div className="scope-note">
                <strong>발표 범위: 유효 {reportSummary.valid} · 의도적 제외 {reportSummary.ignored}</strong>
                <span>비즈니스 위험 {reportSummary.businessRisksDetected}/4 탐지</span>
              </div>
            </div>

            <div className={`status-explanation ${statusMeta.className}`}>
              <strong>{scenario.navLabel}</strong><span>{statusMeta.description}</span>
            </div>

            <div className="test-evidence">
              <span>{evidenceLabel}</span>
              {evidenceNames.length > 0
                ? (
                  <ul>
                    {evidenceNames.map((name) => <li key={name}>{name}</li>)}
                  </ul>
                )
                : <p>이 단계에서는 해당 변이를 실행한 테스트 근거가 없습니다.</p>}
            </div>

            <div className="diff-view" aria-label="코드 변이 비교">
              <div className="diff-toolbar">
                <span>{scenario.mutator}</span><span>{scenario.source}</span>
              </div>
              <code><span className="diff-remove">- {scenario.original}</span></code>
              <code><span className="diff-add">+ {scenario.mutated}</span></code>
            </div>

            {scenario.additionalMutant && (
              <div className="additional-mutant">
                <strong>같은 줄의 추가 변이</strong>
                <code>{scenario.additionalMutant.mutated}</code>
                <span>{scenario.additionalMutant.explanation}</span>
              </div>
            )}

            <div className="test-matrix">
              <div className="matrix-header">
                <span>테스트 입력</span><span>정상 결과</span><span>오류 결과</span>
              </div>
              {visibleTests.map((testCase) => (
                <div className="matrix-row" key={`${scenario.key}-${testCase.input}`}>
                  <span><strong>{testCase.input}</strong><small>{testCase.label}</small></span>
                  <span className={testCase.normal === "미실행" ? "uncovered" : "pass"}>
                    {testCase.normal === "미실행" ? <CircleAlert size={17} /> : <CheckCircle2 size={17} />}
                    {testCase.normal}
                  </span>
                  <span className={
                    testCase.mutation === "발견"
                      ? "caught"
                      : testCase.mutation === "미실행"
                        ? "uncovered"
                        : testCase.mutation === "동일"
                          ? "same"
                        : "missed"
                  }>
                    {testCase.mutation === "발견"
                      ? <CheckCircle2 size={17} />
                      : testCase.mutation === "미실행"
                        ? <CircleAlert size={17} />
                        : testCase.mutation === "동일"
                          ? <Code2 size={17} />
                        : <XCircle size={17} />}
                    {testCase.mutation}
                  </span>
                </div>
              ))}
            </div>

            <div className="command-row">
              <Terminal size={18} aria-hidden="true" />
              <code>{command}</code>
              <CopyCommandButton command={command} />
              <a
                className="icon-button"
                href={`/reports/stryker-${suite.reportName}.html`}
                target="_blank"
                rel="noreferrer"
                aria-label="Stryker HTML 보고서 열기"
                title="Stryker HTML 보고서 열기"
              >
                <ExternalLink size={17} />
              </a>
            </div>
          </article>
        </section>

        <section className="summary-section" aria-labelledby="summary-title">
          <div>
            <p className="section-index">3 · 결론</p>
            <h2 id="summary-title">테스트 통과만으로는 오류 탐지력을 알 수 없습니다.</h2>
          </div>
          <div className="summary-results">
            <div>
              <Monitor size={20} />
              <span>React · StrykerJS</span>
              <strong>20 → 40 → 60 → 80 → 100%</strong>
            </div>
            <div>
              <Server size={20} />
              <span>Python · Cosmic Ray</span>
              <strong>0/4 → 1/4 → 2/4 → 3/4 → 4/4</strong>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <span>AI가 만든 테스트를</span>
        <strong>실제 코드 오류로 다시 검증합니다.</strong>
      </footer>
    </div>
  );
}

export default App;
