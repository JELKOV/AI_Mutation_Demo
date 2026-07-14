import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BadgeCheck,
  Building2,
  CheckCircle2,
  CircleAlert,
  FileJson2,
  Gauge,
  Gavel,
  GitCompareArrows,
  Handshake,
  RefreshCw,
  Server,
  TestTube2,
  WalletCards,
  XCircle,
  Zap,
} from "lucide-react";

import {
  canFinalizeContract,
  canManageCompany,
  canParticipateInBidding,
  isInvalidBudget,
} from "./domain/admarketPolicy.js";
import {
  evaluateRepresentativeComparison,
  REPRESENTATIVE_CASES,
} from "./demo/representativeMutants.js";
import { SCENARIOS } from "./scenarios.js";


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
  "RuntimeError",
]);
const WEAK_SUITE_GAPS = [
  {
    policy: "입찰 참여",
    survivor: "return true",
    omitted: "daysRemaining = -1 → false",
    risk: "마감 이후에도 입찰을 허용하는 오류를 놓칩니다.",
  },
  {
    policy: "회사 관리",
    survivor: "return true",
    omitted: "Master = false, Admin = false → false",
    risk: "권한이 없는 사용자도 관리 가능하다고 판단합니다.",
  },
  {
    policy: "계약 확정",
    survivor: "return false",
    omitted: "요청자 = true, 파트너 = true → true",
    risk: "모두 동의해도 계약을 확정하지 못하는 오류를 놓칩니다.",
  },
];

const parseBudget = (rawValue) => {
  const value = rawValue.trim().toLowerCase();
  if (value === "nan") return Number.NaN;
  if (value === "infinity" || value === "+infinity" || value === "inf") {
    return Number.POSITIVE_INFINITY;
  }
  if (value === "-infinity" || value === "-inf") return Number.NEGATIVE_INFINITY;
  return Number(rawValue);
};

const serializeBudget = (budget) => {
  if (Number.isNaN(budget)) return "NaN";
  if (budget === Number.POSITIVE_INFINITY) return "Infinity";
  if (budget === Number.NEGATIVE_INFINITY) return "-Infinity";
  return budget;
};

const summarizeStryker = (report) => {
  const files = Object.values(report?.files ?? {});
  const mutants = files.flatMap((file) => file.mutants ?? []);
  const active = mutants.filter((mutant) => ACTIVE_STRYKER_STATUSES.has(mutant.status));

  if (active.length === 0) throw new Error("Stryker report has no completed mutants.");

  const count = (status) => active.filter((mutant) => mutant.status === status).length;
  const killed = count("Killed");
  const timeout = count("Timeout");
  const survived = count("Survived");
  const noTests = count("NoCoverage");
  const score = Math.round(((killed + timeout) / active.length) * 100);

  return {
    tool: "StrykerJS",
    runner: "Vitest",
    total: active.length,
    killed,
    survived,
    noTests,
    timeout,
    score,
    survivors: active
      .filter((mutant) => mutant.status === "Survived" || mutant.status === "NoCoverage")
      .slice(0, 3)
      .map((mutant) => mutant.replacement || mutant.mutatorName),
  };
};

const summarizeStrykerWeak = (report) => {
  const summary = summarizeStryker(report);
  const mutants = Object.values(report?.files ?? {})
    .flatMap((file) => file.mutants ?? []);
  const survivors = mutants
    .filter((mutant) => mutant.status === "Survived")
    .map((mutant) => ({
      id: mutant.id,
      line: mutant.location?.start?.line,
      mutator: mutant.mutatorName,
      replacement: mutant.replacement,
    }));

  if (survivors.length === 0) {
    throw new Error("The intentional weak suite contains no Survived mutants.");
  }

  return {
    ...summary,
    tool: "StrykerJS Weak Suite",
    runner: "Vitest · 대표 사례 8개",
    survivors,
  };
};

const summarizeMutmut = (report) => {
  const stats = report?.stats ?? report;
  const total = Number(stats?.total);
  const killed = Number(stats?.killed);
  const survived = Number(stats?.survived ?? 0);
  const noTests = Number(stats?.no_tests ?? stats?.noTests ?? 0);
  const timeout = Number(stats?.timeout ?? 0);

  if (!Number.isFinite(total) || total <= 0 || !Number.isFinite(killed)) {
    throw new Error("Mutmut report does not contain valid total/killed statistics.");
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
  actualSourceLabel = "ACTUAL REPORT",
) => {
  try {
    const response = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
    if (response.status === 404) {
      return {
        tool,
        runner,
        source: "missing",
        sourceLabel: "REPORT MISSING",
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
      sourceLabel: "REPORT ERROR",
      path: url,
      error: error instanceof Error ? error.message : "Unknown report error",
    };
  }
};

const postPolicy = async (endpoint, payload, signal) => {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.detail;
    throw new Error(typeof detail === "string" ? detail : `HTTP ${response.status}`);
  }
  return body;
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
            <span>mutation score</span>
            {healthy ? <BadgeCheck size={24} /> : <CircleAlert size={24} />}
          </div>

          <dl className="report-counts">
            <div><dt>Killed</dt><dd>{report.killed}</dd></div>
            <div><dt>Survived</dt><dd>{report.survived}</dd></div>
            <div><dt>No tests</dt><dd>{report.noTests}</dd></div>
            <div><dt>Total</dt><dd>{report.total}</dd></div>
          </dl>

          <p className="report-ok"><CheckCircle2 size={15} /> 생성된 JSON 리포트를 읽었습니다.</p>

          {report.survivors?.length > 0 && (
            <ul className="survivor-list">
              {report.survivors.map((survivor) => <li key={survivor}><code>{survivor}</code></li>)}
            </ul>
          )}

          {htmlPath && (
            <a className="text-link" href={htmlPath} target="_blank" rel="noreferrer">
              <FileJson2 size={14} /> Stryker HTML 상세 보기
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

function SurvivedLabCard({ report }) {
  const actual = report.source === "lab";
  return (
    <article className={`survived-report-card ${report.source}`}>
      <div className="report-card-head">
        <div className="tool-mark"><CircleAlert size={20} /></div>
        <div>
          <span>{report.runner}</span>
          <h3>{report.tool}</h3>
        </div>
        <span className={`source-badge ${report.source}`}>{report.sourceLabel}</span>
      </div>

      {actual ? (
        <>
          <div className="survived-score">
            <div><strong>{report.survived}</strong><span>Survived</span></div>
            <div><strong>{report.killed}</strong><span>Killed</span></div>
            <div><strong>{report.score}%</strong><span>weak score</span></div>
          </div>
          <ul className="actual-survivors">
            {report.survivors.map((survivor) => (
              <li key={survivor.id}>
                <span>line {survivor.line} · {survivor.mutator}</span>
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
            <FileJson2 size={14} /> 약한 테스트 HTML 상세 보기
          </a>
        </>
      ) : (
        <div className="report-missing">
          <CircleAlert size={20} />
          <div>
            <strong>
              {report.source === "loading"
                ? "Survived 실습 리포트를 읽는 중입니다."
                : report.source === "missing"
                  ? "Survived 실습 리포트가 없습니다."
                  : "Survived 실습 리포트를 검증할 수 없습니다."}
            </strong>
            <p>{report.source === "loading" ? "잠시만 기다려 주세요." : report.error}</p>
            <code>{report.path}</code>
          </div>
        </div>
      )}
    </article>
  );
}

function RepresentativeCaseCard({ kind, definition, comparison, active, onApply }) {
  const different = kind === "different";
  return (
    <article className={`case-card ${kind} ${active ? "active" : ""}`}>
      <div className="case-card-heading">
        <div>
          <span>{different ? "DIFFERENT RESULT" : "SAME RESULT"}</span>
          <h3>{different ? "결함을 구분하는 사례" : "결함을 구분하지 못하는 사례"}</h3>
        </div>
        {active && <strong>현재 입력</strong>}
      </div>
      <p>{definition.label}</p>
      <code>{definition.inputLabel}</code>
      <div className="case-results">
        <div><span>정상 구현</span><strong>{String(comparison.normal)}</strong></div>
        <i>{different ? "≠" : "="}</i>
        <div><span>대표 mutant</span><strong>{String(comparison.mutant)}</strong></div>
      </div>
      <p className="case-meaning">
        {different
          ? "정확한 assertion이면 두 동작의 차이를 탐지할 수 있습니다."
          : "이 입력만 사용하면 잘못된 구현도 테스트를 통과할 수 있습니다."}
      </p>
      <button type="button" onClick={() => onApply(definition.input)}>
        이 사례를 화면에 적용
      </button>
    </article>
  );
}

function App() {
  const [scenarioKey, setScenarioKey] = useState("bidding");
  const [daysRemaining, setDaysRemaining] = useState(0);
  const [isMaster, setIsMaster] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [requesterAgreed, setRequesterAgreed] = useState(true);
  const [partnerAgreed, setPartnerAgreed] = useState(false);
  const [budgetInput, setBudgetInput] = useState("0.01");
  const [backend, setBackend] = useState({ status: "idle", value: null, body: null });
  const [health, setHealth] = useState("checking");
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reports, setReports] = useState({
    stryker: {
      tool: "StrykerJS",
      runner: "Vitest",
      source: "loading",
      sourceLabel: "LOADING",
      path: "/reports/stryker-admarket.json",
    },
    strykerWeak: {
      tool: "StrykerJS Weak Suite",
      runner: "Vitest · 대표 사례 8개",
      source: "loading",
      sourceLabel: "LOADING",
      path: "/reports/stryker-admarket-weak.json",
    },
    mutmut: {
      tool: "Mutmut",
      runner: "pytest",
      source: "loading",
      sourceLabel: "LOADING",
      path: "/reports/mutmut-admarket.json",
    },
  });

  const scenario = SCENARIOS.find((candidate) => candidate.key === scenarioKey);
  const ScenarioIcon = ICONS[scenario.icon];
  const budget = parseBudget(budgetInput);

  const evaluation = useMemo(() => {
    if (scenarioKey === "bidding") {
      const value = canParticipateInBidding(daysRemaining);
      return {
        value,
        label: value ? "입찰 참여 가능" : "입찰 참여 불가",
        detail: daysRemaining === 0
          ? "마감 당일 경계값을 평가했습니다."
          : `${Math.abs(daysRemaining)}일 ${daysRemaining > 0 ? "전" : "후"} 상태입니다.`,
        payload: { days_remaining: daysRemaining },
        representativeInput: { daysRemaining },
      };
    }

    if (scenarioKey === "company") {
      const value = canManageCompany(isMaster, isAdmin);
      return {
        value,
        label: value ? "회사 관리 허용" : "회사 관리 거부",
        detail: `Master ${isMaster ? "ON" : "OFF"} · Admin ${isAdmin ? "ON" : "OFF"}`,
        payload: { is_master: isMaster, is_admin: isAdmin },
        representativeInput: { isMaster, isAdmin },
      };
    }

    if (scenarioKey === "contract") {
      const value = canFinalizeContract(requesterAgreed, partnerAgreed);
      return {
        value,
        label: value ? "계약 확정 가능" : "계약 확정 보류",
        detail: `요청자 ${requesterAgreed ? "동의" : "미동의"} · 파트너 ${partnerAgreed ? "동의" : "미동의"}`,
        payload: {
          requester_agreed: requesterAgreed,
          partner_agreed: partnerAgreed,
        },
        representativeInput: { requesterAgreed, partnerAgreed },
      };
    }

    const value = isInvalidBudget(budget);
    return {
      value,
      label: value ? "유효하지 않은 예산" : "정상 예산",
      detail: `${budgetInput || "빈 값"} → finite positive 계약 ${value ? "위반" : "충족"}`,
      payload: { budget: serializeBudget(budget) },
      representativeInput: { budget },
    };
  }, [
    budget,
    budgetInput,
    daysRemaining,
    isAdmin,
    isMaster,
    partnerAgreed,
    requesterAgreed,
    scenarioKey,
  ]);

  const requestSignature = JSON.stringify(evaluation.payload);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setBackend({ status: "loading", value: null, body: null });
      try {
        const body = await postPolicy(scenario.endpoint, evaluation.payload, controller.signal);
        const value = body?.[scenario.resultKey];
        if (typeof value !== "boolean") {
          throw new Error(`응답에 boolean '${scenario.resultKey}' 필드가 없습니다.`);
        }
        setBackend({ status: "success", value, body });
        setHealth("online");
      } catch (error) {
        if (error?.name === "AbortError") return;
        setBackend({
          status: "error",
          value: null,
          body: null,
          error: error instanceof Error ? error.message : "API request failed",
        });
        setHealth("offline");
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [evaluation.payload, requestSignature, scenario.endpoint, scenario.resultKey]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/health", { signal: controller.signal })
      .then((response) => setHealth(response.ok ? "online" : "offline"))
      .catch((error) => {
        if (error?.name !== "AbortError") setHealth("offline");
      });
    return () => controller.abort();
  }, []);

  const loadReports = useCallback(async () => {
    setReportsLoading(true);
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
        "ACTUAL WEAK RUN",
      ),
      loadJsonReport(
        "/reports/mutmut-admarket.json",
        summarizeMutmut,
        "Mutmut",
        "pytest",
      ),
    ]);
    setReports({ stryker, strykerWeak, mutmut });
    setReportsLoading(false);
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const agreement = backend.status === "success"
    ? backend.value === evaluation.value
    : null;
  const representativeCases = REPRESENTATIVE_CASES[scenarioKey];
  const sameComparison = evaluateRepresentativeComparison(
    scenarioKey,
    representativeCases.same.input,
  );
  const differentComparison = evaluateRepresentativeComparison(
    scenarioKey,
    representativeCases.different.input,
  );
  const currentRepresentativeComparison = evaluateRepresentativeComparison(
    scenarioKey,
    evaluation.representativeInput,
  );

  const isCurrentRepresentativeCase = (definition) => (
    Object.entries(definition.input).every(
      ([key, value]) => Object.is(evaluation.representativeInput[key], value),
    )
  );

  const applyRepresentativeCase = (input) => {
    if (scenarioKey === "bidding") {
      setDaysRemaining(input.daysRemaining);
      return;
    }
    if (scenarioKey === "company") {
      setIsMaster(input.isMaster);
      setIsAdmin(input.isAdmin);
      return;
    }
    if (scenarioKey === "contract") {
      setRequesterAgreed(input.requesterAgreed);
      setPartnerAgreed(input.partnerAgreed);
      return;
    }
    setBudgetInput(String(serializeBudget(input.budget)));
  };

  const renderControls = () => {
    if (scenarioKey === "bidding") {
      return (
        <div className="control-stack">
          <div className="field-heading">
            <label htmlFor="days-remaining">마감까지 남은 일수</label>
            <strong>{daysRemaining > 0 ? `D-${daysRemaining}` : daysRemaining === 0 ? "D-DAY" : `D+${Math.abs(daysRemaining)}`}</strong>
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
                {value === 0 ? "마감 당일" : value > 0 ? `${value}일 전` : `${Math.abs(value)}일 후`}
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
            label="Master 권한"
            falseLabel="없음"
            trueLabel="보유"
            onChange={setIsMaster}
          />
          <BooleanToggle
            checked={isAdmin}
            label="Admin 권한"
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
      </div>
    );
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="AdMarket Mutation Lab 홈">
          <span>AM</span>
          <div><strong>AdMarket</strong><small>Mutation Lab</small></div>
        </a>
        <div className="stack-pills">
          <span><Zap size={14} /> FE · StrykerJS + Vitest</span>
          <span><Server size={14} /> BE · Mutmut + pytest</span>
          <span className={`health ${health}`}><i /> API {health}</span>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div>
            <p className="eyebrow">FULL-STACK TEST QUALITY LAB</p>
            <h1>테스트 통과를 넘어,<br /><em>잘못된 구현을 거부하는지</em> 확인합니다.</h1>
            <p className="hero-copy">
              화면에서 애드마켓 정책 입력을 바꾸면 JavaScript와 FastAPI 결과를 즉시 비교합니다.
              같은 정책에 StrykerJS와 Mutmut를 적용해 Vitest와 pytest의 결함 판별력을 검증합니다.
            </p>
          </div>
          <div className="flow-card" aria-label="Mutation Testing 실행 흐름">
            <div><span>01</span><strong>정상 테스트</strong><small>Vitest · pytest baseline</small></div>
            <i>→</i>
            <div><span>02</span><strong>코드 변이</strong><small>StrykerJS · Mutmut</small></div>
            <i>→</i>
            <div><span>03</span><strong>결함 탐지</strong><small>Killed / Survived</small></div>
          </div>
        </section>

        <section className="workspace-section">
          <div className="section-title">
            <div>
              <p className="eyebrow">RUNTIME POLICY CONTRACT</p>
              <h2>정상 구현끼리의 API 계약을 확인하세요.</h2>
            </div>
            <p>FE/BE 일치는 런타임 계약 결과이며 Mutation 결과는 아닙니다.</p>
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
                  <span>{item.number}</span><Icon size={19} />
                  <strong>{item.shortTitle}</strong>
                </button>
              );
            })}
          </div>

          <div className="runtime-grid">
            <article className="runtime-card input-card">
              <div className="card-heading">
                <div className="scenario-icon"><ScenarioIcon size={23} /></div>
                <div><span>BUSINESS POLICY</span><h3>{scenario.title}</h3></div>
              </div>
              <p className="scenario-description">{scenario.description}</p>
              <div className="rule-comparison">
                <div className="rule-box original">
                  <span>NORMAL RULE</span>
                  <code>{scenario.rule}</code>
                </div>
                <div className="rule-box mutant">
                  <span>REPRESENTATIVE MUTANT</span>
                  <code>{scenario.mutantRule}</code>
                </div>
              </div>
              <div className="discriminator-note">
                <GitCompareArrows size={16} />
                <div><strong>둘을 구분하는 테스트</strong><span>{scenario.discriminator}</span></div>
              </div>
              {renderControls()}
              <p className="risk-note"><CircleAlert size={16} /> {scenario.risk}</p>
            </article>

            <article className="runtime-card comparison-card">
              <div className="card-heading">
                <div className="scenario-icon"><GitCompareArrows size={23} /></div>
                <div><span>NORMAL RUNTIME PARITY</span><h3>정상 Frontend ↔ 정상 Backend</h3></div>
              </div>

              <div className="result-columns">
                <div className={`runtime-result ${evaluation.value ? "positive" : "negative"}`}>
                  <span>FRONTEND · JavaScript</span>
                  <strong>{String(evaluation.value)}</strong>
                  <p>{evaluation.label}</p>
                  <small>{evaluation.detail}</small>
                </div>
                <div className={`runtime-result backend ${backend.status}`}>
                  <span>BACKEND · FastAPI</span>
                  {backend.status === "success" ? (
                    <>
                      <strong>{String(backend.value)}</strong>
                      <p>{backend.value === evaluation.value ? evaluation.label : "프런트와 다른 결과"}</p>
                      <small>POST {scenario.endpoint}</small>
                    </>
                  ) : backend.status === "error" ? (
                    <>
                      <XCircle size={30} />
                      <p>API 연결 실패</p>
                      <small>{backend.error}</small>
                    </>
                  ) : (
                    <>
                      <Activity className="spin" size={30} />
                      <p>정책 평가 요청 중</p>
                      <small>POST {scenario.endpoint}</small>
                    </>
                  )}
                </div>
              </div>

              <div className={`agreement ${agreement === null ? "pending" : agreement ? "matched" : "mismatched"}`}>
                {agreement === null ? <Activity size={19} /> : agreement ? <CheckCircle2 size={19} /> : <XCircle size={19} />}
                <div>
                  <strong>{agreement === null ? "비교 대기" : agreement ? "정상 런타임 판정 일치" : "정상 런타임 판정 불일치"}</strong>
                  <span>{agreement === false ? "API 계약 또는 두 정상 구현의 차이를 확인해야 합니다." : "이 상태는 Killed/Survived 판정이 아닙니다."}</span>
                </div>
              </div>

              <div className="request-preview">
                <span>REQUEST PAYLOAD</span>
                <code>{JSON.stringify(evaluation.payload)}</code>
              </div>
            </article>
          </div>

          <div className="representative-panel">
            <div className="representative-heading">
              <div>
                <p className="eyebrow">REPRESENTATIVE MUTANT PROBE</p>
                <h2>같은 결과 사례와 다른 결과 사례를 분리합니다.</h2>
              </div>
              <div className={`current-probe ${currentRepresentativeComparison.differs ? "different" : "same"}`}>
                <span>현재 입력</span>
                <strong>
                  정상 {String(currentRepresentativeComparison.normal)} {currentRepresentativeComparison.differs ? "≠" : "="} mutant {String(currentRepresentativeComparison.mutant)}
                </strong>
              </div>
            </div>

            <div className="case-grid">
              <RepresentativeCaseCard
                kind="same"
                definition={representativeCases.same}
                comparison={sameComparison}
                active={isCurrentRepresentativeCase(representativeCases.same)}
                onApply={applyRepresentativeCase}
              />
              <RepresentativeCaseCard
                kind="different"
                definition={representativeCases.different}
                comparison={differentComparison}
                active={isCurrentRepresentativeCase(representativeCases.different)}
                onApply={applyRepresentativeCase}
              />
            </div>

            <p className="simulation-note">
              <CircleAlert size={16} /> 이 영역은 발표용 대표 mutant 시뮬레이션입니다. 실제 `Killed`와 `Survived`는 아래 도구 JSON 리포트에서만 판정합니다.
            </p>
          </div>
        </section>

        <section className="mutation-section">
          <div className="section-title">
            <div>
              <p className="eyebrow">MUTATION EVIDENCE</p>
              <h2>실제 Killed와 Survived는 리포트로 확인합니다.</h2>
            </div>
            <button className="refresh-button" type="button" onClick={loadReports} disabled={reportsLoading}>
              <RefreshCw className={reportsLoading ? "spin" : ""} size={16} /> 결과 다시 읽기
            </button>
          </div>

          <div className="report-grid">
            <ReportCard report={reports.stryker} htmlPath="/reports/stryker-admarket.html" />
            <ReportCard report={reports.mutmut} />
          </div>

          <div className="gate-explanation">
            <Gauge size={23} />
            <div>
              <strong>Quality Gate: 각 도구가 만든 변이 범위에서 Survived 0</strong>
              <p>Stryker와 Mutmut의 전체 변이 수는 operator와 탐색 범위가 달라 서로 비교하거나 합산하지 않습니다.</p>
            </div>
          </div>

          <div className="survived-lab">
            <div className="survived-lab-heading">
              <div>
                <p className="eyebrow">INTENTIONAL WEAK SUITE</p>
                <h3>문제 사례: 입력 분기가 빠지면 실제 mutant가 살아남습니다.</h3>
              </div>
              <span>별도 실제 실행 · QUALITY GATE 제외</span>
            </div>

            <div className="survived-lab-grid">
              <div className="weak-gap-list">
                {WEAK_SUITE_GAPS.map((gap) => (
                  <article key={gap.policy}>
                    <div><strong>{gap.policy}</strong><code>{gap.survivor}</code></div>
                    <p><span>누락 테스트</span>{gap.omitted}</p>
                    <small>{gap.risk}</small>
                  </article>
                ))}
              </div>
              <SurvivedLabCard report={reports.strykerWeak} />
            </div>

            <p className="weak-suite-note">
              위 21/21 품질 리포트와 합산하지 않습니다. 동일한 production 정책에 대표 사례 8개만 적용한 별도 Stryker 실행이며, 빠진 거부·허용 분기는 전체 테스트에 포함되어 있어 세 변이 모두 Killed됩니다.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <span>AdMarket runtime mutation-testing lab</span>
        <strong>Coverage는 실행 여부를, Mutation은 판별력을 묻습니다.</strong>
      </footer>
    </div>
  );
}

export default App;
