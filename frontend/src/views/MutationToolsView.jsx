import { useState } from "react";

import {
  CI_FLOW,
  CI_REFERENCE,
  DEMO_COMMANDS,
  MUTATION_EXAMPLE,
  MUTATION_PIPELINE,
  MUTATION_REFERENCE,
  MUTATION_TERMS,
  MUTATION_TOOLS,
  RESULT_REFERENCE,
} from "../content/presentationData.js";


const TOOL_SLIDES = [
  { id: "concept", label: "작동 원리" },
  { id: "stryker", label: "StrykerJS" },
  { id: "mutmut", label: "Mutmut" },
  { id: "verdict", label: "결과와 CI" },
];

function HorizontalFlow({ steps, className = "" }) {
  return (
    <div className={`horizontal-flow ${className}`}>
      {steps.map((step, index) => (
        <div key={`${step.number}-${step.title}`} className="horizontal-flow-item">
          <div>
            <span>{step.number}</span>
            <strong>{step.title}<em>{step.korean}</em></strong>
            <small>{step.detail}</small>
          </div>
          {index < steps.length - 1 && <i aria-hidden="true">→</i>}
        </div>
      ))}
    </div>
  );
}

function SourceGuide({ source }) {
  return (
    <div className="source-guide">
      <div>
        <span>{source.label}</span>
        <strong>{source.title}</strong>
        <p>{source.description}</p>
        <small>{source.useFor}</small>
      </div>
      <a href={source.url} target="_blank" rel="noreferrer">원문에서 확인하기 ↗</a>
    </div>
  );
}

function ConceptSlide() {
  return (
    <article className="tool-slide concept-slide">
      <header className="tool-slide-heading">
        <span>01 · MUTATION TESTING</span>
        <h1>운영 코드에 작은 결함을 넣고, 테스트가 잡는지 확인합니다.</h1>
        <p>Mutation Testing은 코드 자체가 아니라 기존 테스트의 결함 탐지력을 검증합니다.</p>
      </header>

      <HorizontalFlow steps={MUTATION_PIPELINE} />

      <div className="mutation-example">
        <div className="mutation-code-diff">
          <span>실제 프로젝트 예시 · {MUTATION_EXAMPLE.title}</span>
          <div className="code-before"><small>Original · 원본 코드</small><code>{MUTATION_EXAMPLE.normal}</code></div>
          <i aria-hidden="true">→</i>
          <div className="code-after"><small>Mutant · 변이 코드</small><code>{MUTATION_EXAMPLE.mutant}</code></div>
        </div>
        <div className="mutation-case-grid">
          {MUTATION_EXAMPLE.cases.map((item) => (
            <div key={item.input} className={`mutation-case ${item.tone}`}>
              <code>{item.input}</code>
              <div>
                <span>Original · 원본 <strong>{item.normal}</strong></span>
                <span>Mutant · 변이 <strong>{item.mutant}</strong></span>
              </div>
              <small>{item.verdict}</small>
            </div>
          ))}
        </div>
      </div>

      <SourceGuide source={MUTATION_REFERENCE} />
    </article>
  );
}

function ToolDetailSlide({ tool }) {
  return (
    <article className={`tool-slide tool-detail-slide ${tool.id}`}>
      <header className="tool-identity">
        <div className="tool-monogram">{tool.id === "stryker" ? "JS" : "PY"}</div>
        <div>
          <span>{tool.badge}</span>
          <h1>{tool.name}</h1>
          <p>{tool.summary}</p>
        </div>
      </header>

      <div className="tool-detail-grid">
        <section className="tool-stage-list" aria-label={`${tool.name} 실행 단계`}>
          {tool.stages.map((stage, index) => (
            <div key={stage.name} className="tool-stage-item">
              <span>{String(index + 1).padStart(2, "0")}</span>
              <div><strong>{stage.name}<em>{stage.korean}</em></strong><p>{stage.detail}</p></div>
            </div>
          ))}
        </section>

        <aside className="tool-runtime-card">
          <div><span>Runner · 테스트 실행기</span><strong>{tool.runner}</strong></div>
          <div><span>Target · 대상 파일</span><code>{tool.target}</code></div>
          <div><span>Output · 결과 형식</span><strong>{tool.report}</strong></div>
          <ul>
            {tool.facts.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
        </aside>
      </div>

      <div className="tool-command-row">
        <div className="command-line dark">
          <span>Git Bash</span>
          <code>{tool.command}</code>
        </div>
        <div className="source-links">
          {tool.links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noreferrer">
              <span>{link.badge}</span>
              <strong>{link.label} ↗</strong>
              <small>{link.description}</small>
              <em>{link.appliesTo}</em>
            </a>
          ))}
        </div>
      </div>
    </article>
  );
}

function VerdictSlide({ onOpenTest }) {
  return (
    <article className="tool-slide verdict-slide">
      <header className="tool-slide-heading compact">
        <span>04 · RESULT &amp; CI</span>
        <h1>테스트의 반응이 mutant의 상태를 결정합니다.</h1>
      </header>

      <div className="verdict-grid">
        {MUTATION_TERMS.map((term) => (
          <div key={term.name} className={`verdict-card ${term.tone}`}>
            <span>{term.group} · {term.groupKorean}</span>
            <strong>{term.name}<em>{term.korean}</em></strong>
            <small>{term.meaning}</small>
          </div>
        ))}
      </div>

      <div className="score-formula">
        <span>Stryker Mutation score · 변이 탐지율</span>
        <strong>(Killed + Timeout) / Valid mutants × 100</strong>
        <small>Valid mutants · 평가 대상 변이 = Killed + Timeout + Survived + NoCoverage</small>
        <p>Mutmut 결과는 export-cicd-stats의 Killed / Total 값을 별도로 표시합니다.</p>
      </div>

      <SourceGuide source={RESULT_REFERENCE} />

      <div className="improvement-loop" aria-label="Survived 개선 반복">
        <div><span>01</span><strong>Survived · 미탐지 확인</strong></div><i>→</i>
        <div><span>02</span><strong>Missing assertion · 빠진 검증 분석</strong></div><i>→</i>
        <div><span>03</span><strong>Test update · 테스트 보강</strong></div><i>→</i>
        <div><span>04</span><strong>Killed · 탐지 결과 확인</strong></div>
      </div>

      <HorizontalFlow steps={CI_FLOW} className="ci-flow" />

      <div className="ci-reference-card">
        <div>
          <span>{CI_REFERENCE.published}</span>
          <a href={CI_REFERENCE.url} target="_blank" rel="noreferrer">{CI_REFERENCE.title} ↗</a>
          <p>{CI_REFERENCE.takeaway}</p>
          <ul>
            {CI_REFERENCE.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
        </div>
        <small>{CI_REFERENCE.versionNote}</small>
      </div>

      <div className="verdict-actions">
        <div className="demo-command-list">
          {DEMO_COMMANDS.map((item) => (
            <div key={item.label}><span>{item.label}</span><code>{item.command}</code></div>
          ))}
        </div>
        <button type="button" onClick={onOpenTest}>실제 리포트 확인 →</button>
      </div>
    </article>
  );
}

function MutationToolsView({ onOpenTest }) {
  const [activeSlide, setActiveSlide] = useState("concept");
  const tool = MUTATION_TOOLS.find((item) => item.id === activeSlide);

  return (
    <section className="tool-deck" aria-label="Mutation 도구 설명 슬라이드">
      <nav className="tool-slide-tabs" aria-label="도구 설명 단계">
        {TOOL_SLIDES.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            className={activeSlide === slide.id ? "active" : ""}
            aria-pressed={activeSlide === slide.id}
            onClick={() => setActiveSlide(slide.id)}
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            {slide.label}
          </button>
        ))}
      </nav>

      {activeSlide === "concept" && <ConceptSlide />}
      {tool && <ToolDetailSlide tool={tool} />}
      {activeSlide === "verdict" && <VerdictSlide onOpenTest={onOpenTest} />}
    </section>
  );
}

export default MutationToolsView;
