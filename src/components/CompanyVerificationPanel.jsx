import React, { useEffect, useState } from 'react';
import {
  Building2,
  Mail,
  Globe,
  Link2,
  Briefcase,
  RefreshCw,
  Server,
  Laptop,
  ExternalLink,
} from 'lucide-react';
import { VerificationStatusBadge } from './RiskBadge.jsx';

export default function CompanyVerificationPanel({
  entities,
  verification,
  isVerifying,
  onReverify,
}) {
  const [companyName, setCompanyName] = useState(entities?.companyName || '');
  const [websiteUrl, setWebsiteUrl] = useState(entities?.websiteUrl || '');
  const [careersPageUrl, setCareersPageUrl] = useState(entities?.careersPageUrl || '');

  useEffect(() => {
    setCompanyName(entities?.companyName || '');
    setWebsiteUrl(entities?.websiteUrl || '');
    setCareersPageUrl(entities?.careersPageUrl || '');
  }, [entities]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onReverify({
      ...entities,
      companyName: companyName.trim(),
      websiteUrl: websiteUrl.trim(),
      careersPageUrl: careersPageUrl.trim(),
    });
  };

  const isLocalOnly = verification?.source !== 'backend';

  return (
    <section className="card section-card" aria-labelledby="company-verify-heading">
      <div className="card-header-row">
        <div>
          <div className="eyebrow-row">
            <Building2 size={16} className="text-accent" />
            <span className="eyebrow-text">Company Verification Engine</span>
          </div>
          <h3 id="company-verify-heading">Extracted Company & Domain Checks</h3>
          <p className="card-subtitle">
            Compares extracted recruiter emails and application links against an official company
            domain and optional careers page.
          </p>
        </div>

        <span className={`source-pill ${isLocalOnly ? 'source-local' : 'source-backend'}`}>
          {isLocalOnly ? <Laptop size={14} /> : <Server size={14} />}
          <span>{isLocalOnly ? 'Local Heuristic Only' : 'Live Backend DNS/HTTP'}</span>
        </span>
      </div>

      <div className="extracted-entities-grid">
        <div className="entity-box">
          <span className="entity-label">
            <Building2 size={14} /> Company Name
          </span>
          <strong className="entity-value">{entities?.companyName || 'Not detected'}</strong>
        </div>

        <div className="entity-box">
          <span className="entity-label">
            <Briefcase size={14} /> Job / Internship Role
          </span>
          <strong className="entity-value">{entities?.jobRole || 'Not detected'}</strong>
        </div>

        <div className="entity-box">
          <span className="entity-label">
            <Mail size={14} /> Recruiter Email
          </span>
          <strong className="entity-value mono-text">
            {entities?.recruiterEmail || 'Not detected'}
          </strong>
        </div>

        <div className="entity-box">
          <span className="entity-label">
            <Globe size={14} /> Website URL
          </span>
          <strong className="entity-value mono-text">
            {entities?.websiteUrl || 'Not detected'}
          </strong>
        </div>

        <div className="entity-box entity-box-wide">
          <span className="entity-label">
            <Link2 size={14} /> Application URL
          </span>
          <strong className="entity-value mono-text">
            {entities?.applicationUrl || 'Not detected'}
          </strong>
        </div>
      </div>

      <form className="verify-override-form" onSubmit={handleSubmit}>
        <div className="verify-override-header">
          <h4>Compare Against Official Company & Careers Page</h4>
          <p>
            Optionally enter the real company’s official website or careers URL to cross-check
            domain matches and role availability.
          </p>
        </div>
        <div className="verify-inputs-grid">
          <label className="field-group">
            <span>Company Name</span>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="e.g., Acme Technologies"
            />
          </label>
          <label className="field-group">
            <span>Official Website URL</span>
            <input
              type="text"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              placeholder="e.g., https://acme.com"
            />
          </label>
          <label className="field-group">
            <span>Official Careers Page URL</span>
            <input
              type="text"
              value={careersPageUrl}
              onChange={(e) => setCareersPageUrl(e.target.value)}
              placeholder="e.g., https://acme.com/careers"
            />
          </label>
        </div>
        <div className="verify-form-actions">
          {careersPageUrl && (
            <a
              href={/^https?:\/\//i.test(careersPageUrl) ? careersPageUrl : `https://${careersPageUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
            >
              <ExternalLink size={14} />
              <span>Open Careers Page</span>
            </a>
          )}
          <button type="submit" className="btn btn-secondary btn-sm" disabled={isVerifying}>
            <RefreshCw size={14} className={isVerifying ? 'spin' : ''} />
            <span>{isVerifying ? 'Checking...' : 'Run Verification Check'}</span>
          </button>
        </div>
      </form>

      <div className="verification-checks-list">
        {(verification?.checks || []).map((check) => (
          <div key={check.id} className="verification-check-row">
            <div className="verification-check-main">
              <div className="verification-check-top">
                <h5>{check.label}</h5>
                <span className="method-tag">{check.method}</span>
              </div>
              <p className="verification-summary">{check.summary}</p>
              {check.details && <p className="verification-details">{check.details}</p>}
            </div>
            <div className="verification-check-status">
              <VerificationStatusBadge status={check.status} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
