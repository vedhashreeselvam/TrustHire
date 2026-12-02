import React, { useEffect } from 'react';
import { X, ShieldCheck, Lock, Mail } from 'lucide-react';

const MODAL_CONTENT = {
  about: {
    title: 'About TrustHire',
    icon: ShieldCheck,
    body: [
      'TrustHire is an educational and defensive cybersecurity tool built to help students, fresh graduates, and job seekers spot fraudulent internship and job offers before sharing money or sensitive documents.',
      'Instead of giving an opaque "Real" or "Fake" verdict, TrustHire breaks down the exact phrases, payment requests, urgency cues, and domain mismatches that make an offer suspicious.',
      'Important: A Low Risk score only indicates that no obvious scam indicators were matched in the text—it is never a guarantee that an offer is genuine.',
    ],
  },
  privacy: {
    title: 'Privacy & Data Handling',
    icon: Lock,
    body: [
      'Screenshot OCR runs directly inside your browser using Tesseract.js. Uploaded offer screenshots are not uploaded to external third-party OCR servers.',
      'Rule-based scam analysis runs locally in your browser, and your scan history and verification checklists are stored solely in your browser’s localStorage.',
      'Only extracted company identifiers (company name, recruiter email domain, and URLs) are sent to the local TrustHire Express verification service when performing DNS/HTTP checks.',
    ],
  },
  contact: {
    title: 'Contact & Reporting Scams',
    icon: Mail,
    body: [
      'If you encountered a recruitment scam and already shared financial or identity details, immediately contact your bank/payment provider, change compromised passwords, and report the incident to your local cybercrime portal (e.g., cybercrime.gov.in in India or reportfraud.ftc.gov in the US).',
      'For questions, feedback, or pattern suggestions for TrustHire, reach the project maintainer via the workspace repository or university career-cell security desk.',
    ],
  },
};

export default function InfoModal({ type, onClose }) {
  useEffect(() => {
    if (!type) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [type, onClose]);

  if (!type || !MODAL_CONTENT[type]) return null;
  const info = MODAL_CONTENT[type];
  const Icon = info.icon;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="info-modal-title" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Icon size={20} className="text-accent" />
            <h3 id="info-modal-title">{info.title}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          {info.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
