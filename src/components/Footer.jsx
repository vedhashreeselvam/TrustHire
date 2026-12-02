import React from 'react';
import { Shield } from 'lucide-react';

export default function Footer({ onOpenInfo, onNavigate }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="footer-title-row">
            <Shield size={18} className="text-accent" />
            <strong>TrustHire</strong>
          </div>
          <p className="footer-desc">
            Explainable recruitment scam analysis and company verification for students, fresh
            graduates, and job seekers.
          </p>
        </div>

        <div className="footer-links-group">
          <div className="footer-col">
            <span className="footer-heading">Platform</span>
            <button type="button" className="footer-link" onClick={() => onNavigate('scanner')}>
              Offer Scanner
            </button>
            <button type="button" className="footer-link" onClick={() => onNavigate('learn')}>
              Learn About Job Scams
            </button>
            <button type="button" className="footer-link" onClick={() => onNavigate('history')}>
              Scan History
            </button>
          </div>

          <div className="footer-col">
            <span className="footer-heading">Information</span>
            <button type="button" className="footer-link" onClick={() => onOpenInfo('about')}>
              About
            </button>
            <button type="button" className="footer-link" onClick={() => onOpenInfo('privacy')}>
              Privacy
            </button>
            <button type="button" className="footer-link" onClick={() => onOpenInfo('contact')}>
              Contact
            </button>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>TrustHire • Built to explain risk indicators, not replace independent due diligence.</span>
        <span>Local OCR & Browser Storage • Optional Verification API</span>
      </div>
    </footer>
  );
}
