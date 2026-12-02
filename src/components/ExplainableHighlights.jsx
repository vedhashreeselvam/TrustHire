import React, { useState } from 'react';
import { Highlighter, Info, ShieldCheck } from 'lucide-react';
import { RiskBadge } from './RiskBadge.jsx';

export default function ExplainableHighlights({ text, spans = [], indicators = [] }) {
  const [activeSpanIndex, setActiveSpanIndex] = useState(null);

  const renderAnnotatedText = () => {
    if (!text) return null;
    if (!spans.length) {
      return <pre className="annotated-text">{text}</pre>;
    }

    const parts = [];
    let cursor = 0;

    spans.forEach((span, idx) => {
      if (span.start > cursor) {
        parts.push(
          <span key={`plain-${idx}`}>{text.slice(cursor, span.start)}</span>
        );
      }
      const isActive = activeSpanIndex === idx;
      parts.push(
        <mark
          key={`mark-${idx}`}
          className={`phrase-highlight phrase-${span.riskLevel} ${isActive ? 'active' : ''}`}
          onClick={() => setActiveSpanIndex(isActive ? null : idx)}
          title={`${span.category}: ${span.explanation}`}
        >
          {text.slice(span.start, span.end)}
        </mark>
      );
      cursor = span.end;
    });

    if (cursor < text.length) {
      parts.push(<span key="plain-end">{text.slice(cursor)}</span>);
    }

    return <div className="annotated-text">{parts}</div>;
  };

  return (
    <section className="card section-card" aria-labelledby="why-flagged-heading">
      <div className="card-header-row">
        <div>
          <div className="eyebrow-row">
            <Highlighter size={16} className="text-accent" />
            <span className="eyebrow-text">Explainable Scam Detection</span>
          </div>
          <h3 id="why-flagged-heading">Why This Offer Was Flagged</h3>
          <p className="card-subtitle">
            Suspicious phrases are highlighted directly inside your submitted message alongside the
            exact reason each pattern poses a risk.
          </p>
        </div>
        <span className="pill-count">
          {spans.length} {spans.length === 1 ? 'phrase' : 'phrases'} highlighted
        </span>
      </div>

      {spans.length === 0 ? (
        <div className="empty-state-box">
          <ShieldCheck size={20} className="text-success" />
          <div>
            <strong>No suspicious phrases matched our text rules.</strong>
            <p>
              This does not prove the offer is genuine. Review the Company Verification checks and
              complete the Verification Checklist below before taking action.
            </p>
          </div>
        </div>
      ) : (
        <div className="explainable-grid">
          <div className="annotated-box">
            <div className="annotated-box-header">
              <span>Submitted Offer (Click any highlighted phrase)</span>
              <div className="legend-row">
                <span className="legend-item legend-high">High Risk</span>
                <span className="legend-item legend-medium">Medium Risk</span>
              </div>
            </div>
            {renderAnnotatedText()}
          </div>

          <div className="phrase-cards-list">
            {spans.map((span, idx) => (
              <button
                key={`${span.ruleId}-${span.start}`}
                type="button"
                className={`phrase-card ${activeSpanIndex === idx ? 'active' : ''}`}
                onClick={() => setActiveSpanIndex(activeSpanIndex === idx ? null : idx)}
              >
                <div className="phrase-card-top">
                  <code className="phrase-quote">“{span.phrase}”</code>
                  <RiskBadge level={span.riskLevel} />
                </div>
                <div className="phrase-card-category">{span.category}</div>
                <p className="phrase-card-explanation">{span.explanation}</p>
              </button>
            ))}

            {indicators
              .filter((ind) => ind.id === 'missing_company_info')
              .map((ind) => (
                <div key={ind.id} className="phrase-card phrase-card-structural">
                  <div className="phrase-card-top">
                    <span className="phrase-quote structural-label">
                      <Info size={14} /> Structural Observation
                    </span>
                    <RiskBadge level={ind.riskLevel} />
                  </div>
                  <div className="phrase-card-category">{ind.category}</div>
                  <p className="phrase-card-explanation">{ind.evidence[0]} {ind.explanation}</p>
                </div>
              ))}
          </div>
        </div>
      )}
    </section>
  );
}
