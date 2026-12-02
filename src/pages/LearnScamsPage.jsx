import React from 'react';
import { BookOpen, ShieldAlert, CheckCircle2, XCircle, ArrowRight, ScanSearch } from 'lucide-react';
import { EDUCATIONAL_SCAM_GUIDE, SCAM_RULES } from '../data/scamRules.js';
import { RiskBadge } from '../components/RiskBadge.jsx';

const COMPARISON_ROWS = [
  {
    aspect: 'Upfront Fees',
    legit: 'Never charges registration, laptop, ID card, or refundable deposit fees.',
    scam: 'Asks for ₹499–₹5,000 via UPI/QR for "seat confirmation" or "training certificate".',
  },
  {
    aspect: 'Recruiter Email',
    legit: 'Uses the official corporate domain (e.g., recruiting@company.com).',
    scam: 'Uses @gmail.com, @outlook.com, @yahoo.com, or lookalike domains.',
  },
  {
    aspect: 'Interview Process',
    legit: 'Conducts structured phone/video/technical interviews before making an offer.',
    scam: 'Claims "direct selection without interview" or interviews solely via WhatsApp text.',
  },
  {
    aspect: 'Application Links',
    legit: 'Links to the official company careers page or recognized ATS (Greenhouse, Lever, Workday).',
    scam: 'Uses bit.ly shorteners, Google Forms, or Telegram channels.',
  },
  {
    aspect: 'Timeline',
    legit: 'Provides reasonable time (several days) to review and sign the offer.',
    scam: 'Pressures you to pay or respond within 10–30 minutes.',
  },
];

export default function LearnScamsPage({ onNavigate }) {
  return (
    <div className="container learn-page">
      <div className="page-header page-header-split">
        <div>
          <span className="eyebrow-text">Scam Education Hub</span>
          <h1>How to Spot Fake Jobs & Internship Scams</h1>
          <p>
            Learn the exact tactics scammers use against students and fresh graduates—and the 12
            risk signals TrustHire checks automatically.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('scanner')}
        >
          <ScanSearch size={16} />
          <span>Scan an Offer</span>
        </button>
      </div>

      <section className="learn-section">
        <h2>Common Recruitment Scam Types</h2>
        <div className="scam-guide-grid">
          {EDUCATIONAL_SCAM_GUIDE.map((item) => (
            <article key={item.type} className="card guide-card">
              <div className="guide-card-top">
                <h3>{item.type}</h3>
                <RiskBadge level="high" label={item.severity} />
              </div>
              <ul className="guide-tactics">
                {item.tactics.map((t, idx) => (
                  <li key={idx}>{t}</li>
                ))}
              </ul>
              <div className="guide-spot-box">
                <strong>How to spot it:</strong> {item.howToSpot}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="learn-section">
        <h2>Legitimate Offer vs. Recruitment Scam</h2>
        <div className="card table-card">
          <div className="comparison-table">
            <div className="comp-row comp-head">
              <div>Signal</div>
              <div>
                <CheckCircle2 size={15} className="text-success" /> Legitimate Hiring Practice
              </div>
              <div>
                <XCircle size={15} className="text-danger" /> Common Scam Indicator
              </div>
            </div>
            {COMPARISON_ROWS.map((row) => (
              <div key={row.aspect} className="comp-row">
                <div className="comp-aspect">{row.aspect}</div>
                <div className="comp-legit">{row.legit}</div>
                <div className="comp-scam">{row.scam}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="learn-section">
        <h2>The 12 Indicators TrustHire Inspects</h2>
        <div className="rules-catalog-grid">
          {SCAM_RULES.map((rule, index) => (
            <div key={rule.id} className="card rule-catalog-card">
              <div className="rule-catalog-top">
                <span className="rule-index">#{String(index + 1).padStart(2, '0')}</span>
                <RiskBadge level={rule.riskLevel} />
              </div>
              <h3>{rule.category}</h3>
              <p>{rule.explanation}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card emergency-card">
        <div className="emergency-icon">
          <ShieldAlert size={24} className="text-danger" />
        </div>
        <div className="emergency-content">
          <h3>Already sent money or sensitive documents?</h3>
          <p>
            Immediately stop communicating with the scammer, contact your bank or UPI provider to
            dispute the transaction, freeze or monitor compromised IDs, and report the incident to
            your university placement cell and national cybercrime reporting portal.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onNavigate('scanner')}
        >
          <span>Verify Another Offer</span>
          <ArrowRight size={15} />
        </button>
      </section>
    </div>
  );
}
