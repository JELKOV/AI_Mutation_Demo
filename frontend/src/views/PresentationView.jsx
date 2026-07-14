import { useState } from "react";

import { PRESENTATION_SLIDES } from "../content/presentationData.js";

function PresentationVisual({ slide }) {
  if (slide.layout === "comparison") {
    return (
      <div className="pass-gap-visual">
        {slide.comparison.map((item) => (
          <div key={item.label} className={`pass-gap-card ${item.tone}`}>
            <span>{item.label} · {item.korean}</span>
            <strong>{item.value}</strong>
            <em>{item.valueKorean}</em>
            <small>{item.detail}</small>
          </div>
        ))}
      </div>
    );
  }

  if (slide.layout === "process") {
    return (
      <div className="presentation-process">
        {slide.process.map((step, index) => (
          <div key={step.label} className="presentation-process-item">
            <div>
              <span>{step.label}</span>
              <strong>{step.title}<em>{step.korean}</em></strong>
              <small>{step.detail}</small>
            </div>
            {index < slide.process.length - 1 && <i aria-hidden="true">→</i>}
          </div>
        ))}
      </div>
    );
  }

  if (slide.layout === "video") {
    return (
      <div className="presentation-video">
        <div className="presentation-video-frame">
          <iframe
            src={slide.video.embedUrl}
            title={slide.video.title}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <div className="presentation-video-meta">
          <a
            className="presentation-video-source"
            href={slide.video.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            {slide.video.source} · {slide.video.duration} · {slide.video.caption}
          </a>
          <a href={slide.video.watchUrl} target="_blank" rel="noreferrer">
            YouTube에서 열기 ↗
          </a>
        </div>
      </div>
    );
  }

  if (slide.layout === "demo") {
    return (
      <div className="demo-route">
        {slide.demoSteps.map((step, index) => (
          <div key={step.label} className="demo-route-item">
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div><strong>{step.label}<em>{step.korean}</em></strong><small>{step.detail}</small></div>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function PresentationView({ onOpenTools, onOpenTest }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const slide = PRESENTATION_SLIDES[slideIndex];
  const lastSlide = slideIndex === PRESENTATION_SLIDES.length - 1;

  const moveSlide = (offset) => {
    setSlideIndex((current) => current + offset);
  };

  return (
    <section className="presentation-deck" aria-labelledby="presentation-slide-title">
      <div className="deck-progress">
        <span>{slide.label}</span>
        <div aria-label={`발표 슬라이드 ${slideIndex + 1}/${PRESENTATION_SLIDES.length}`}>
          {PRESENTATION_SLIDES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`${index + 1}번 슬라이드로 이동`}
              aria-current={slideIndex === index ? "step" : undefined}
              className={slideIndex === index ? "active" : ""}
              onClick={() => setSlideIndex(index)}
            />
          ))}
        </div>
        <strong>{String(slideIndex + 1).padStart(2, "0")} / {String(PRESENTATION_SLIDES.length).padStart(2, "0")}</strong>
      </div>

      <article className={`presentation-slide ${slide.layout}`}>
        {slide.layout === "quote" && <span className="quote-mark" aria-hidden="true">“</span>}
        <div className="slide-copy">
          <span>{slide.number} · {slide.label}</span>
          <h1 id="presentation-slide-title">
            {slide.title}
            {slide.emphasis && <em>{slide.emphasis}</em>}
          </h1>
          <p>{slide.supporting}</p>
        </div>

        <PresentationVisual slide={slide} />

        {slide.command && (
          <div className="slide-command">
            <span>Git Bash</span>
            <code>{slide.command}</code>
          </div>
        )}

        <div className="speaker-note">
          <span>발표할 문장</span>
          <p>{slide.speakerPrompt}</p>
        </div>

        {lastSlide && (
          <div className="slide-actions">
            <button type="button" onClick={onOpenTools}>도구 설명으로 이동</button>
            <button type="button" className="primary" onClick={onOpenTest}>실제 테스트 바로 보기</button>
          </div>
        )}
      </article>

      <div className="deck-controls">
        <button type="button" onClick={() => moveSlide(-1)} disabled={slideIndex === 0}>
          ← 이전
        </button>
        <span>{slide.title}</span>
        <button type="button" onClick={() => moveSlide(1)} disabled={lastSlide}>
          다음 →
        </button>
      </div>
    </section>
  );
}

export default PresentationView;
