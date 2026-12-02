import React from 'react';
import { ListChecks, ShieldAlert, CheckCircle2, ArrowRight } from 'lucide-react';
import { RiskBadge } from './RiskBadge.jsx';

export default function RiskBreakdown({ analysis }) {
  const { indicators = [], ruleBreakdown = [], riskScore = 0, rawScore = 0 } = analysis;

  return (
    <section className="card section-card" aria-labelledby="risk-breakdown-heading">
      <div className="card-header-row">
        <div>
          <div className="eyebrow-row">
            <ListChecks size={16} className="text-accent" />
            <span className="eyebrow-text">Transparent Rule Engine</span>
          </div>
          <h3 id="risk-breakdown-heading">Risk Indicators & Weighted Score Breakdown</h3>
          <p className="card-subtitle">
            Score is computed transparently from matched rules across 12 recruitment scam
            categories, capped at 100.
          </p>
        </div>
      </div>

      {ruleBreakdown.length > 0 && (
        <div className="score-math-box">
          <div className="score-math-header">
            <span>Weighted Scoring Breakdown</span>
            <span className="mono-text">
              {rawScore > 100
                ? `${rawScore} pts (capped at 100 / 100)`
                : `${riskScore} / 100`}
            </span>
          </div>
          <div className="score-chips">
            {ruleBreakdown.map((item) => (
              <div key={item.id} className={`score-chip score-chip-${item.riskLevel}`}>
                <span>{item.category}</span>
                <strong>+{item.points}</strong>
              </div>
            ))}
          </div>
        </div>
      )}

      {indicators.length === 0 ? (
        <div className="empty-state-box">
          <CheckCircle2 size={20} className="text-success" />
          <div>
            <strong>0 rule-based red flags detected across 12 scam categories.</strong>
            <p>
              Keep in mind that well-written phishing offers or impersonated brand letters can
              still pass text pattern checks. Always verify company domains independently.
            </p>
          </div>
        </div>
      ) : (
        <div className="indicators-grid">
          {indicators.map((indicator) => (
            <article key={indicator.id} className="indicator-card">
              <div className="indicator-card-header">
                <div>
                  <span className="indicator-category">{indicator.category}</span>
                  <h4>{indicator.title}</h4>
                </div>
                <div className="indicator-meta">
                  <RiskBadge level={indicator.riskLevel} />
                  <span className="weight-pill">+{indicator.weight} pts</span>
                </div>
              </div>

              <p className="indicator-explanation">{indicator.explanation}</p>

              <div className="indicator-evidence">
                <span className="evidence-label">Extracted Evidence</span>
                <div className="evidence-list">
                  {indicator.evidence.map((snippet, idx) => (
                    <code key={idx} className="evidence-chip">
                      {snippet}
                    </code>
                  ))}
                </div>
              </div>

              <div className="indicator-action">
                <ArrowRight size={14} className="text-accent" />
                <span>
                  <strong>Recommended Action:</strong> {indicator.recommendedAction}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="authenticity-banner">
        <ShieldAlert size={18} />
        <p>{analysis.authenticityNotice}</p>
      </div>
    </section>
  );
}
