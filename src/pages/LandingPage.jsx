import React from 'react';
import {
  ShieldCheck,
  ScanSearch,
  BookOpen,
  Upload,
  Highlighter,
  Building2,
  ClipboardCheck,
  AlertTriangle,
  ArrowRight,
  Info,
} from 'lucide-react';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Upload Screenshot or Paste Text',
    description:
      'Drop an image of a WhatsApp, Telegram, or email offer (extracted locally via Tesseract OCR) or paste the message directly.',
    icon: Upload,
  },
  {
    step: '02',
    title: '12-Rule Pattern Analysis',
    description:
      'Transparent weighted rules inspect payment demands, artificial urgency, guaranteed selection claims, and sensitive data requests.',
    icon: ScanSearch,
  },
  {
    step: '03',
    title: 'Company & Domain Verification',
    description:
      'Extracts company names, emails, and links, checking domain matches and careers pages via our verification backend.',
    icon: Building2,
  },
  {
    step: '04',
    title: 'Explainable Report & Checklist',
    description:
      'See exact highlighted phrases explaining why an offer was flagged, plus a personalised checklist to complete before responding.',
    icon: ClipboardCheck,
  },
];

const FEATURES = [
  {
    title: 'Explainable "Why Flagged" Highlights',
    description:
      'Instead of an opaque fake/real label, TrustHire highlights exact suspicious phrases in your message and explains the scam tactic behind each one.',
    icon: Highlighter,
  },
  {
    title: 'Browser-Side Screenshot OCR',
    description:
      'Upload JPG, PNG, or WEBP screenshots. Tesseract.js extracts text right in your browser and lets you edit typos before scanning.',
    icon: Upload,
  },
  {
    title: 'Honest Company Domain Checks',
    description:
      'Distinguishes verified corporate domains from free webmail, URL shorteners, and Google Forms—and never fakes verification when offline.',
    icon: Building2,
  },
  {
    title: 'Personalised Verification Checklist',
    description:
      'Every scan generates a 5-point verification checklist tailored to the offer, saved automatically in local storage for your review.',
    icon: ShieldCheck,
  },
];

const DEMO_STATS = [
  {
    value: '12',
    label: 'Scam Indicator Categories',
    note: 'Active rule engine coverage',
  },
  {
    value: '68%',
    label: 'Fee-Based Scam Pattern',
    note: 'Illustrative demo metric: registration & deposit lures',
  },
  {
    value: '74%',
    label: 'Free Webmail / Chat Lures',
    note: 'Illustrative demo metric: Gmail/WhatsApp impersonation',
  },
  {
    value: '5-Step',
    label: 'Verification Checklist',
    note: 'Guided due-diligence workflow',
  },
];

export default function LandingPage({ onNavigate }) {
  return (
    <div className="landing-page">
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <ShieldCheck size={15} className="text-accent" />
              <span>Recruitment Security & Offer Verification</span>
            </div>
            <h1>Before You Trust an Offer, Verify It.</h1>
            <p className="hero-subtitle">
              TrustHire helps students, fresh graduates, and job seekers inspect suspicious job and
              internship offers. Upload a screenshot or paste a message to uncover hidden red flags,
              verify recruiter domains, and understand the exact evidence behind the risk score.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onNavigate('scanner')}
              >
                <ScanSearch size={18} />
                <span>Scan an Offer</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => onNavigate('learn')}
              >
                <BookOpen size={18} />
                <span>Learn About Job Scams</span>
              </button>
            </div>
            <p className="hero-disclaimer">
              <Info size={14} />
              <span>
                TrustHire measures suspicious patterns—never rely on any automated score alone as
                proof an offer is genuine.
              </span>
            </p>
          </div>

          <div className="hero-preview-card" aria-label="Sample explainable scan preview">
            <div className="preview-header">
              <span className="preview-title">Sample Explainable Inspection</span>
              <span className="badge badge-danger">
                <AlertTriangle size={13} />
                High Risk • 82 / 100
              </span>
            </div>

            <div className="preview-message-box">
              <p>
                “Congratulations! You are{' '}
                <mark className="phrase-highlight phrase-high">selected without interview</mark>.{' '}
                <mark className="phrase-highlight phrase-high">Pay ₹999 registration fee</mark>{' '}
                and <mark className="phrase-highlight phrase-medium">apply within 10 minutes</mark>{' '}
                to <code className="inline-code">hr.offer@gmail.com</code>.”
              </p>
            </div>

            <div className="preview-evidence-list">
              <div className="preview-evidence-item">
                <span className="dot dot-danger" />
                <div>
                  <strong>“Pay ₹999 registration fee”</strong>
                  <span>Upfront payment request (+28 pts)</span>
                </div>
              </div>
              <div className="preview-evidence-item">
                <span className="dot dot-danger" />
                <div>
                  <strong>“selected without interview”</strong>
                  <span>Unrealistic recruitment promise (+22 pts)</span>
                </div>
              </div>
              <div className="preview-evidence-item">
                <span className="dot dot-warning" />
                <div>
                  <strong>“apply within 10 minutes”</strong>
                  <span>Artificial urgency pressure (+14 pts)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow-text">Workflow</span>
            <h2>How TrustHire Works</h2>
            <p>
              Every submitted offer goes through transparent rule evaluation, domain extraction, and
              human-in-the-loop verification.
            </p>
          </div>

          <div className="steps-grid">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.step} className="card step-card">
                  <div className="step-top">
                    <span className="step-number">{item.step}</span>
                    <div className="step-icon-box">
                      <Icon size={18} className="text-accent" />
                    </div>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-section section-alt">
        <div className="container">
          <div className="section-heading">
            <span className="eyebrow-text">Capabilities</span>
            <h2>Built to Explain, Not Just Label</h2>
            <p>
              Designed for beginners navigating internships and campus placements who need clear
              evidence, not black-box verdicts.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <article key={feat.title} className="card feature-card">
                  <div className="feature-icon-wrap">
                    <Icon size={20} className="text-accent" />
                  </div>
                  <h3>{feat.title}</h3>
                  <p>{feat.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="container">
          <div className="section-heading section-heading-row">
            <div>
              <span className="eyebrow-text">Reference Benchmarks</span>
              <h2>Common Recruitment Scam Patterns</h2>
              <p>
                Overview of the scam signals TrustHire targets. Percentage figures below are clearly
                labelled illustrative demo data.
              </p>
            </div>
            <span className="demo-data-badge">Illustrative Demo Data</span>
          </div>

          <div className="stats-grid">
            {DEMO_STATS.map((stat) => (
              <div key={stat.label} className="card stat-card">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-note">{stat.note}</div>
              </div>
            ))}
          </div>

          <div className="cta-banner card">
            <div>
              <h3>Received a suspicious internship message or offer letter?</h3>
              <p>
                Inspect it now in under a minute using screenshot OCR or direct text paste.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('scanner')}
            >
              <span>Open Offer Scanner</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
