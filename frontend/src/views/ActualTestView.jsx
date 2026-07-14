import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  CircleAlert,
  FileJson2,
  Gavel,
  GitCompareArrows,
  Handshake,
  RefreshCw,
  TestTube2,
  WalletCards,
} from "lucide-react";

import { evaluateRepresentativeComparison } from "../demo/representativeMutants.js";
import { SCENARIOS } from "../scenarios.js";


const ICONS = {
  gavel: Gavel,
  company: Building2,
  handshake: Handshake,
  wallet: WalletCards,
};

const BUDGET_PRESETS = ["-1", "0", "0.01", "100000", "NaN", "Infinity"];
const ACTIVE_STRYKER_STATUSES = new Set([
  "Killed",
  "Survived",
  "NoCoverage",
  "Timeout",
]);
const MUTATOR_LABELS = {
  ConditionalExpression: "조건식 변경",
  EqualityOperator: "비교 연산자 변경",
  LogicalOperator: "논리 연산자 변경",
  BooleanLiteral: "참·거짓 변경",
  BlockStatement: "코드 블록 제거",
};

const createInitialReports = () => ({
  stryker: {
    tool: "StrykerJS",
    runner: "Vitest",
    source: "loading",
    sourceLabel: "불러오는 중 · LOADING",
    path: "/reports/stryker-admarket.json",
  },
  strykerWeak: {
    tool: "StrykerJS Weak Suite",
    runner: "Vitest · 대표 사례 8개",
    source: "loading",
    sourceLabel: "불러오는 중 · LOADING",
    path: "/reports/stryker-admarket-weak.json",
  },
  mutmut: {
    tool: "Mutmut",
    runner: "pytest",
    source: "loading",
    sourceLabel: "불러오는 중 · LOADING",
    path: "/reports/mutmut-admarket.json",
  },
});

const parseBudget = (rawValue) => {
  const value = rawValue.trim().toLowerCase();
  if (value === "nan") return Number.NaN;
  if (value === "infinity" || value === "+infinity" || value === "inf") {
    return Number.POSITIVE_INFINITY;
  }
  if (value === "-infinity" || value === "-inf") return Number.NEGATIVE_INFINITY;
  return Number(rawValue);
};

const summarizeStryker = (report) => {
  const mutants = Object.values(report.files).flatMap((file) => file.mutants);
  const active = mutants.filter((mutant) => ACTIVE_STRYKER_STATUSES.has(mutant.status));

  if (active.length === 0) throw new Error("완료된 Stryker 변이 결과가 없습니다.");

  const count = (status) => active.filter((mutant) => mutant.status === status).length;
  const killed = count("Killed");
  const timeout = count("Timeout");
  const survived = count("Survived");
  const noTests = count("NoCoverage");

  return {
    tool: "StrykerJS",
    runner: "Vitest",
    total: active.length,
    killed,
    survived,
    noTests,
    timeout,
    score: Math.round(((killed + timeout) / active.length) * 100),
    survivors: active
      .filter((mutant) => mutant.status === "Survived" || mutant.status === "NoCoverage")
      .slice(0, 3)
      .map((mutant) => mutant.replacement || mutant.mutatorName),
  };
};

const summarizeStrykerWeak = (report) => {
  const summary = summarizeStryker(report);
  const mutants = Object.values(report.files).flatMap((file) => file.mutants);
  const survivors = mutants
    .filter((mutant) => mutant.status === "Survived")
    .map((mutant) => ({
      id: mutant.id,
      line: mutant.location.start.line,
      mutator: mutant.mutatorName,
      replacement: mutant.replacement,
    }));

  if (survivors.length === 0) {
    throw new Error("약한 테스트 실행에 Survived 결과가 없습니다.");
  }

  return {
    ...summary,
    tool: "StrykerJS Weak Suite",
    runner: "Vitest · 대표 사례 8개",
    survivors,
  };
};

const summarizeMutmut = (report) => {
  const { total, killed, survived, no_tests: noTests, timeout } = report;

  if (![total, killed, survived, noTests, timeout].every(Number.isInteger)) {
    throw new Error("Mutmut 리포트의 결과 수치가 올바르지 않습니다.");
  }

  return {
    tool: "Mutmut",
    runner: "pytest",
    total,
    killed,
    survived,
    noTests,
    timeout,
    score: Math.round((killed / total) * 100),
    survivors: [],
  };
};

const loadJsonReport = async (
  url,
  summarize,
  tool,
  runner,
  actualSource = "actual",
  actualSourceLabel = "실제 실행 · ACTUAL",
) => {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (response.status === 404) {
      return {
        tool,
        runner,
        source: "missing",
        sourceLabel: "리포트 없음 · MISSING",
        path: url,
        error: "HTTP 404",
      };
    }
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return {
      ...summarize(await response.json()),
      source: actualSource,
      sourceLabel: actualSourceLabel,
      path: url,
    };
  } catch (error) {
    return {
      tool,
      runner,
      source: "error",
      sourceLabel: "리포트 오류 · ERROR",
      path: url,
      error: error.message,
    };
  }
};

const loadReports = async () => {
  const [stryker, strykerWeak, mutmut] = await Promise.all([
    loadJsonReport(
      "/reports/stryker-admarket.json",
      summarizeStryker,
      "StrykerJS",
      "Vitest",
    ),
    loadJsonReport(
      "/reports/stryker-admarket-weak.json",
      summarizeStrykerWeak,
      "StrykerJS Weak Suite",
      "Vitest · 대표 사례 8개",
      "lab",
      "약한 테스트 실행 · WEAK RUN",
    ),
    loadJsonReport(
      "/reports/mutmut-admarket.json",
      summarizeMutmut,
      "Mutmut",
      "pytest",
    ),
  ]);
  return { stryker, strykerWeak, mutmut };
};

function BooleanToggle({ checked, label, falseLabel, trueLabel, onChange }) {
  return (
    <label className="boolean-toggle">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="toggle-track" aria-hidden="true"><span /></span>
      <strong>{checked ? trueLabel : falseLabel}</strong>
    </label>
  );
}

function ReportCard({ report, htmlPath }) {
  const actual = report.source === "actual";
  const healthy = actual
    && report.survived === 0
    && report.noTests === 0
    && report.score === 100;

  return (
    <article className={`report-card ${report.source}`}>
      <div className="report-card-head">
        <div className="tool-mark"><TestTube2 size={20} /></div>
        <div>
          <span>{report.runner}</span>
          <h3>{report.tool}</h3>
        </div>
        <span className={`source-badge ${report.source}`}>{report.sourceLabel}</span>
      </div>

      {actual ? (
        <>
          <div className="report-score">
            <strong>{report.score}%</strong>
            <span>Mutation score · 변이 탐지율</span>
            {healthy ? <BadgeCheck size={24} /> : <CircleAlert size={24} />}
          </div>

          <dl className="report-counts">
            <div><dt>Killed<small>탐지됨</small></dt><dd>{report.killed}</dd></div>
            <div><dt>Survived<small>미탐지</small></dt><dd>{report.survived}</dd></div>
            <div><dt>No tests<small>실행 테스트 없음</small></dt><dd>{report.noTests}</dd></div>
            <div><dt>Total<small>전체 변이</small></dt><dd>{report.total}</dd></div>
          </dl>

          <p className="report-ok"><CheckCircle2 size={15} /> 생성된 JSON 리포트를 읽었습니다.</p>

          {report.survivors.length > 0 && (
            <ul className="survivor-list">
              {report.survivors.map((survivor) => (
                <li key={survivor}><code>{survivor}</code></li>
              ))}
            </ul>
          )}

          {htmlPath && (
            <a className="text-link" href={htmlPath} target="_blank" rel="noreferrer">
              <FileJson2 size={14} /> HTML report · 상세 결과 보기
            </a>
          )}
        </>
      ) : (
        <div className="report-missing">
          <CircleAlert size={20} />
          <div>
            <strong>
              {report.source === "loading"
                ? "리포트를 읽는 중입니다."
                : report.source === "missing"
                  ? "실행 리포트를 찾지 못했습니다."
                  : "리포트를 검증할 수 없습니다."}
            </strong>
            <p>{report.source === "loading" ? "잠시만 기다려 주세요." : report.error}</p>
            <code>{report.path}</code>
          </div>
        </div>
      )}
    </article>
  );
}

function WeakRunCard({ report }) {
  const actual = report.source === "lab";

  return (
    <article className={`weak-report-card ${report.source}`}>
      <div className="report-card-head">
        <div className="tool-mark warning"><CircleAlert size={20} /></div>
        <div>
          <span>{report.runner}</span>
          <h3>{report.tool}</h3>
        </div>
        <span className={`source-badge ${report.source}`}>{report.sourceLabel}</span>
      </div>

      {actual ? (
        <>
          <div className="weak-score">
            <div><strong>{report.survived}</strong><span>Survived · 미탐지</span></div>
            <div><strong>{report.killed}</strong><span>Killed · 탐지됨</span></div>
            <div><strong>{report.score}%</strong><span>Weak score · 약한 테스트 탐지율</span></div>
          </div>
          <ul className="actual-survivors">
            {report.survivors.map((survivor) => (
              <li key={survivor.id}>
                <span>코드 {survivor.line}줄 · {MUTATOR_LABELS[survivor.mutator] || "코드 변경"} ({survivor.mutator})</span>
                <code>{survivor.replacement}</code>
              </li>
            ))}
          </ul>
          <a
            className="text-link"
            href="/reports/stryker-admarket-weak.html"
            target="_blank"
            rel="noreferrer"
          >
            <FileJson2 size={14} /> Weak run HTML · 약한 테스트 상세 보기
          </a>
        </>
      ) : (
        <div className="report-missing">
          <CircleAlert size={20} />
          <div>
            <strong>
              {report.source === "loading"
                ? "Survived 리포트를 읽는 중입니다."
                : report.source === "missing"
                  ? "Survived 리포트가 없습니다."
                  : "Survived 리포트를 검증할 수 없습니다."}
            </strong>
            <p>{report.source === "loading" ? "잠시만 기다려 주세요." : report.error}</p>
            <code>{report.path}</code>
          </div>
        </div>
      )}
    </article>
  );
}

function ActualTestView() {
  const [scenarioKey, setScenarioKey] = useState("bidding");
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [isMaster, setIsMaster] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [requesterAgreed, setRequesterAgreed] = useState(true);
  const [partnerAgreed, setPartnerAgreed] = useState(false);
  const [budgetInput, setBudgetInput] = useState("0");
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reports, setReports] = useState(createInitialReports);

  const scenario = SCENARIOS.find((candidate) => candidate.key === scenarioKey);
  const ScenarioIcon = ICONS[scenario.icon];
  const practice = {
    bidding: {
      input: { daysRemaining },
      label: `daysRemaining = ${daysRemaining}`,
    },
    company: {
      input: { isMaster, isAdmin },
      label: `Master = ${isMaster}, Admin = ${isAdmin}`,
    },
    contract: {
      input: { requesterAgreed, partnerAgreed },
      label: `요청자 = ${requesterAgreed}, 파트너 = ${partnerAgreed}`,
    },
    budget: {
      input: { budget: parseBudget(budgetInput) },
      label: `budget = ${budgetInput || "빈 값"}`,
    },
  }[scenarioKey];
  const comparison = evaluateRepresentativeComparison(scenarioKey, practice.input);

  const refreshReports = async () => {
    setReportsLoading(true);
    setReports(await loadReports());
    setReportsLoading(false);
  };

  useEffect(() => {
    loadReports().then((nextReports) => {
      setReports(nextReports);
      setReportsLoading(false);
    });
  }, []);

  const renderControls = () => {
    if (scenarioKey === "bidding") {
      return (
        <div className="control-stack">
          <div className="field-heading">
            <label htmlFor="days-remaining">마감까지 남은 일수</label>
            <strong>
              {daysRemaining > 0
                ? `D-${daysRemaining}`
                : daysRemaining === 0
                  ? "D-DAY"
                  : `D+${Math.abs(daysRemaining)}`}
            </strong>
          </div>
          <input
            id="days-remaining"
            type="range"
            min="-3"
            max="7"
            step="1"
            value={daysRemaining}
            onChange={(event) => setDaysRemaining(Number(event.target.value))}
          />
          <div className="preset-row">
            {[-1, 0, 1, 7].map((value) => (
              <button
                key={value}
                type="button"
                className={daysRemaining === value ? "active" : ""}
                onClick={() => setDaysRemaining(value)}
              >
                {value === 0
                  ? "마감 당일"
                  : value > 0
                    ? `${value}일 전`
                    : `${Math.abs(value)}일 후`}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (scenarioKey === "company") {
      return (
        <div className="control-stack">
          <BooleanToggle
            checked={isMaster}
            label="Master · 최고 관리자 권한"
            falseLabel="없음"
            trueLabel="보유"
            onChange={setIsMaster}
          />
          <BooleanToggle
            checked={isAdmin}
            label="Admin · 관리자 권한"
            falseLabel="없음"
            trueLabel="보유"
            onChange={setIsAdmin}
          />
        </div>
      );
    }

    if (scenarioKey === "contract") {
      return (
        <div className="control-stack">
          <BooleanToggle
            checked={requesterAgreed}
            label="요청자 동의"
            falseLabel="미동의"
            trueLabel="동의"
            onChange={setRequesterAgreed}
          />
          <BooleanToggle
            checked={partnerAgreed}
            label="파트너 동의"
            falseLabel="미동의"
            trueLabel="동의"
            onChange={setPartnerAgreed}
          />
        </div>
      );
    }

    return (
      <div className="control-stack">
        <label className="text-field" htmlFor="budget-input">
          <span>예산</span>
          <input
            id="budget-input"
            type="text"
            value={budgetInput}
            onChange={(event) => setBudgetInput(event.target.value)}
            spellCheck="false"
          />
        </label>
        <div className="preset-row budget-presets">
          {BUDGET_PRESETS.map((value) => (
            <button
              key={value}
              type="button"
              className={budgetInput === value ? "active" : ""}
              onClick={() => setBudgetInput(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <small className="input-help">NaN · 숫자가 아님 / Infinity · 무한대</small>
      </div>
    );
  };

  return (
    <section className="view actual-test-view" aria-labelledby="actual-test-title">
      <header className="view-heading">
        <div>
          <span className="view-label">SCENARIO PRACTICE · 실습 시나리오</span>
          <h1 id="actual-test-title">Mutation 실습과 실제 결과</h1>
        </div>
        <p>대표 변이로 테스트 입력을 연습한 뒤 실제 도구 리포트를 확인합니다.</p>
      </header>

      <section className="test-block" aria-labelledby="practice-title">
        <div className="block-heading">
          <div>
            <span>PRACTICE FLOW · 실습 순서</span>
            <h2 id="practice-title">상황 → 대표 변이 → 테스트 시나리오</h2>
          </div>
          <p>실제 Killed·Survived 판정은 아래 Stryker·Mutmut 리포트에서 확인합니다.</p>
        </div>

        <div className="policy-tabs" role="tablist" aria-label="AdMarket 정책 선택">
          {SCENARIOS.map((item) => {
            const Icon = ICONS[item.icon];
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={scenarioKey === item.key}
                className={scenarioKey === item.key ? "active" : ""}
                onClick={() => setScenarioKey(item.key)}
              >
                <span>{item.number}</span>
                <Icon size={18} />
                <strong>{item.shortTitle}</strong>
              </button>
            );
          })}
        </div>

        <div className="practice-grid">
          <article className="practice-card scenario-practice-card">
            <div className="card-heading">
              <div className="scenario-icon"><ScenarioIcon size={22} /></div>
              <div><span>SITUATION · 실습 상황</span><h3>{scenario.title}</h3></div>
            </div>
            <p className="scenario-description">{scenario.situation}</p>

            <div className="practice-rule-diff">
              <div>
                <span>Original · 원본 규칙</span>
                <code>{scenario.rule}</code>
              </div>
              <i aria-hidden="true">→</i>
              <div>
                <span>Mutant · 대표 변이</span>
                <code>{scenario.mutantRule}</code>
              </div>
            </div>

            <div className="scenario-risk">
              <span>Business risk · 업무 위험</span>
              <p>{scenario.risk}</p>
            </div>

            {renderControls()}
          </article>

          <article className="practice-card practice-result-card">
            <div className="card-heading">
              <div className="scenario-icon"><GitCompareArrows size={22} /></div>
              <div><span>INPUT CHECK · 입력 판별력</span><h3>원본 코드와 대표 mutant 비교</h3></div>
            </div>

            <div className="current-practice-input">
              <span>Current input · 현재 입력</span>
              <code>{practice.label}</code>
            </div>

            <div className="practice-results">
              <div>
                <span>Original · 원본 결과</span>
                <strong>{String(comparison.normal)}</strong>
              </div>
              <div>
                <span>Mutant · 변이 결과</span>
                <strong>{String(comparison.mutant)}</strong>
              </div>
            </div>

            <div className={`practice-verdict ${comparison.differs ? "distinguishes" : "misses"}`}>
              <strong>
                {comparison.differs
                  ? "Distinguishing input · 변이를 잡는 입력"
                  : "Weak input · 변이를 놓치는 입력"}
              </strong>
              <p>
                {comparison.differs
                  ? "두 결과가 다르므로 이 기대값을 assertion으로 검증하면 mutant를 Killed할 수 있습니다."
                  : "두 결과가 같으므로 이 입력만 검사하면 잘못된 코드도 테스트를 통과할 수 있습니다."}
              </p>
            </div>

            <div className="given-when-then">
              <strong>Recommended Killing test · 추천 변이 탐지 테스트</strong>
              <div><span>Given · 준비</span><p>{scenario.test.given}</p></div>
              <div><span>When · 실행</span><p>{scenario.test.when}</p></div>
              <div><span>Then · 기대</span><p>{scenario.test.then}</p></div>
            </div>

            <div className="practice-assertion">
              <span>Vitest assertion · 실제 검증식</span>
              <code>{scenario.test.assertion}</code>
            </div>
          </article>
        </div>

        <div className="practice-case-grid">
          <article className="practice-case weak">
            <span>Weak case · 놓치는 사례</span>
            <code>{scenario.weakCase.input}</code>
            <div>Original {scenario.weakCase.normal} · Mutant {scenario.weakCase.mutant}</div>
            <p>{scenario.weakCase.lesson}</p>
          </article>
          <article className="practice-case killing">
            <span>Killing case · 잡는 사례</span>
            <code>{scenario.killingCase.input}</code>
            <div>Original {scenario.killingCase.normal} · Mutant {scenario.killingCase.mutant}</div>
            <p>{scenario.killingCase.lesson}</p>
          </article>
        </div>
      </section>

      <section className="test-block" aria-labelledby="report-title">
        <div className="block-heading report-heading">
          <div>
            <span>ACTUAL REPORTS · 실제 실행 리포트</span>
            <h2 id="report-title">도구가 생성한 Mutation 실행 결과</h2>
          </div>
          <button
            className="refresh-button"
            type="button"
            onClick={refreshReports}
            disabled={reportsLoading}
          >
            <RefreshCw className={reportsLoading ? "spin" : ""} size={16} />
            리포트 다시 읽기
          </button>
        </div>

        <div className="report-grid">
          <ReportCard report={reports.stryker} htmlPath="/reports/stryker-admarket.html" />
          <ReportCard report={reports.mutmut} />
        </div>

        <div className="weak-run-section">
          <div className="weak-run-heading">
            <div>
              <span>WEAK RUN · 약한 테스트 실행</span>
              <h3>의도적으로 약한 테스트의 Survived 결과</h3>
            </div>
            <small>별도 실행 · Quality Gate(품질 기준) 점수에는 미포함</small>
          </div>
          <WeakRunCard report={reports.strykerWeak} />
        </div>
      </section>
    </section>
  );
}

export default ActualTestView;
