import React from 'react';
import { ClipboardCheck, Check, AlertTriangle, CircleDashed } from 'lucide-react';

export default function VerificationChecklist({ checklist = [], onUpdateItem }) {
  const verifiedCount = checklist.filter((item) => item.status === 'verified').length;
  const suspiciousCount = checklist.filter((item) => item.status === 'suspicious').length;

  return (
    <section className="card section-card" aria-labelledby="checklist-heading">
      <div className="card-header-row">
        <div>
          <div className="eyebrow-row">
            <ClipboardCheck size={16} className="text-accent" />
            <span className="eyebrow-text">Personalised Verification Workflow</span>
          </div>
          <h3 id="checklist-heading">Offer Verification Checklist</h3>
          <p className="card-subtitle">
            Complete each manual check below before replying, clicking links, or sharing documents.
            Your progress saves automatically in your browser.
          </p>
        </div>

        <div className="checklist-progress-pill">
          <span>
            {verifiedCount} / {checklist.length} Verified
          </span>
        </div>
      </div>

      {suspiciousCount > 0 && (
        <div className="inline-alert inline-alert-danger">
          <AlertTriangle size={16} />
          <span>
            You flagged {suspiciousCount} {suspiciousCount === 1 ? 'item' : 'items'} as suspicious.
            Do not proceed or send any money/documents until resolved through official channels.
          </span>
        </div>
      )}

      {suspiciousCount === 0 && checklist.length > 0 && verifiedCount === checklist.length && (
        <div className="inline-alert inline-alert-success">
          <Check size={16} />
          <span>
            All 5 manual checks marked verified. Still avoid sending money or sensitive IDs until
            you confirm onboarding via an official corporate portal.
          </span>
        </div>
      )}

      <div className="checklist-items">
        {checklist.map((item) => (
          <div key={item.id} className={`checklist-row checklist-state-${item.status}`}>
            <div className="checklist-content">
              <div className="checklist-question">{item.question}</div>
              <p className="checklist-hint">{item.hint}</p>
            </div>

            <div className="checklist-controls" role="group" aria-label={item.question}>
              <button
                type="button"
                className={`state-btn ${item.status === 'verified' ? 'active-verified' : ''}`}
                onClick={() => onUpdateItem(item.id, 'verified')}
              >
                <Check size={14} />
                <span>Verified</span>
              </button>
              <button
                type="button"
                className={`state-btn ${item.status === 'suspicious' ? 'active-suspicious' : ''}`}
                onClick={() => onUpdateItem(item.id, 'suspicious')}
              >
                <AlertTriangle size={14} />
                <span>Suspicious</span>
              </button>
              <button
                type="button"
                className={`state-btn ${item.status === 'unchecked' ? 'active-unchecked' : ''}`}
                onClick={() => onUpdateItem(item.id, 'unchecked')}
              >
                <CircleDashed size={14} />
                <span>Unchecked</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
