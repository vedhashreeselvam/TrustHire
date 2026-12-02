import React from 'react';
import { History, Trash2, ArrowUpRight, ScanSearch, ClipboardCheck } from 'lucide-react';
import { RiskBadge } from '../components/RiskBadge.jsx';

export default function HistoryPage({
  history = [],
  onSelectRecord,
  onDeleteRecord,
  onClearHistory,
  onNavigate,
}) {
  return (
    <div className="container history-page">
      <div className="page-header page-header-split">
        <div>
          <span className="eyebrow-text">Local Browser Storage</span>
          <h1>Scan History</h1>
          <p>
            Previous offer inspections and verification checklist progress are saved locally in
            your browser.
          </p>
        </div>

        {history.length > 0 && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClearHistory}>
            <Trash2 size={15} />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <section className="card empty-history-card">
          <div className="empty-history-icon">
            <History size={28} className="text-accent" />
          </div>
          <h3>No saved scans yet</h3>
          <p>
            Once you analyse an offer screenshot or message, TrustHire saves the report and your
            verification checklist here.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('scanner')}
          >
            <ScanSearch size={16} />
            <span>Scan Your First Offer</span>
          </button>
        </section>
      ) : (
        <div className="history-list">
          {history.map((record) => {
            const entities = record.analysis?.entities || {};
            const outcome = record.analysis?.outcome || { level: 'low', label: 'Low Risk' };
            const checklist = record.checklist || [];
            const verifiedCount = checklist.filter((c) => c.status === 'verified').length;
            const dateStr = new Date(record.createdAt).toLocaleString();

            return (
              <article key={record.id} className="card history-card">
                <div className="history-card-main">
                  <div className="history-top-row">
                    <RiskBadge level={outcome.level} label={`${outcome.label} • ${record.analysis.riskScore}/100`} />
                    <span className="history-date">{dateStr}</span>
                    <span className="method-tag">
                      {record.sourceMethod === 'screenshot' ? 'Screenshot OCR' : 'Text Input'}
                    </span>
                  </div>

                  <h3>
                    {entities.companyName || 'Unidentified Company'}
                    {entities.jobRole ? ` — ${entities.jobRole}` : ''}
                  </h3>

                  <p className="history-snippet">
                    {record.text.slice(0, 180)}
                    {record.text.length > 180 ? '...' : ''}
                  </p>

                  <div className="history-meta-row">
                    <span>
                      {record.analysis.indicators.length} suspicious{' '}
                      {record.analysis.indicators.length === 1 ? 'indicator' : 'indicators'}
                    </span>
                    <span className="checklist-mini">
                      <ClipboardCheck size={14} className="text-accent" />
                      Checklist: {verifiedCount}/{checklist.length} verified
                    </span>
                  </div>
                </div>

                <div className="history-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onSelectRecord(record)}
                  >
                    <span>Open Report</span>
                    <ArrowUpRight size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onDeleteRecord(record.id)}
                    aria-label="Delete scan record"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
