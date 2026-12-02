import React, { useEffect, useRef, useState } from 'react';
import { FileText, Image as ImageIcon, ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';
import ScreenshotUpload from '../components/ScreenshotUpload.jsx';
import TextOfferInput from '../components/TextOfferInput.jsx';
import ScoreGauge from '../components/ScoreGauge.jsx';
import { RiskBadge } from '../components/RiskBadge.jsx';
import ExplainableHighlights from '../components/ExplainableHighlights.jsx';
import CompanyVerificationPanel from '../components/CompanyVerificationPanel.jsx';
import VerificationChecklist from '../components/VerificationChecklist.jsx';
import RiskBreakdown from '../components/RiskBreakdown.jsx';
import { analyzeOffer } from '../engine/analysisEngine.js';
import { verifyCompanyWithBackend } from '../services/verificationApi.js';

export default function ScannerPage({
  activeRecord,
  onSaveNewScan,
  onUpdateChecklist,
}) {
  const [inputMode, setInputMode] = useState('text');
  const [offerText, setOfferText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [currentScan, setCurrentScan] = useState(activeRecord || null);
  const resultsRef = useRef(null);

  useEffect(() => {
    if (activeRecord) {
      setCurrentScan(activeRecord);
      setOfferText(activeRecord.text || '');
    }
  }, [activeRecord]);

  const handleAnalyze = async (rawText, sourceMethod) => {
    const trimmed = (rawText || '').trim();
    if (!trimmed) return;

    setIsAnalyzing(true);
    setOfferText(trimmed);

    const analysis = analyzeOffer(trimmed);
    const verification = await verifyCompanyWithBackend(analysis.entities);

    const record = {
      id: `scan_${Date.now()}`,
      sourceMethod,
      createdAt: analysis.analyzedAt,
      text: trimmed,
      analysis,
      verification,
      checklist: analysis.checklist,
    };

    setCurrentScan(record);
    onSaveNewScan(record);
    setIsAnalyzing(false);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleReverify = async (updatedEntities) => {
    if (!currentScan) return;
    setIsVerifying(true);
    const verification = await verifyCompanyWithBackend(updatedEntities);
    const updatedScan = {
      ...currentScan,
      analysis: {
        ...currentScan.analysis,
        entities: updatedEntities,
      },
      verification,
    };
    setCurrentScan(updatedScan);
    onSaveNewScan(updatedScan);
    setIsVerifying(false);
  };

  const handleChecklistChange = (itemId, nextStatus) => {
    if (!currentScan) return;
    const updatedChecklist = currentScan.checklist.map((item) =>
      item.id === itemId ? { ...item, status: nextStatus } : item
    );
    const updatedScan = { ...currentScan, checklist: updatedChecklist };
    setCurrentScan(updatedScan);
    onUpdateChecklist(currentScan.id, updatedChecklist);
  };

  const outcome = currentScan?.analysis?.outcome;

  return (
    <div className="container scanner-page">
      <div className="page-header">
        <div>
          <span className="eyebrow-text">Offer Scanner</span>
          <h1>Analyse a Job or Internship Offer</h1>
          <p>
            Upload a screenshot for local OCR extraction or paste the full message below. Both
            input methods run the same explainable analysis and company verification engine.
          </p>
        </div>
      </div>

      <section className="card scanner-card">
        <div className="mode-tabs" role="tablist" aria-label="Offer input method">
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'text'}
            className={`mode-tab ${inputMode === 'text' ? 'active' : ''}`}
            onClick={() => setInputMode('text')}
          >
            <FileText size={16} />
            <span>Text Input</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={inputMode === 'screenshot'}
            className={`mode-tab ${inputMode === 'screenshot' ? 'active' : ''}`}
            onClick={() => setInputMode('screenshot')}
          >
            <ImageIcon size={16} />
            <span>Screenshot Upload (OCR)</span>
          </button>
        </div>

        {inputMode === 'text' ? (
          <TextOfferInput
            text={offerText}
            setText={setOfferText}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
          />
        ) : (
          <ScreenshotUpload onAnalyze={handleAnalyze} isAnalyzing={isAnalyzing} />
        )}
      </section>

      {currentScan && (
        <div ref={resultsRef} className="results-stack">
          <section className={`card summary-banner summary-${outcome.level}`} aria-live="polite">
            <div className="summary-gauge-col">
              <ScoreGauge score={currentScan.analysis.riskScore} level={outcome.level} />
              <span className="gauge-caption">Illustrative Risk Score</span>
            </div>

            <div className="summary-details-col">
              <div className="summary-top-row">
                <RiskBadge level={outcome.level} label={outcome.label} />
                <span className="summary-meta">
                  {currentScan.analysis.indicators.length}{' '}
                  {currentScan.analysis.indicators.length === 1 ? 'indicator' : 'indicators'}{' '}
                  detected • Input: {currentScan.sourceMethod === 'screenshot' ? 'OCR Screenshot' : 'Pasted Text'}
                </span>
              </div>

              <h2 className="summary-headline">{outcome.summary}</h2>

              <p className="summary-distinction">
                {outcome.level === 'low' ? (
                  <>
                    <ShieldCheck size={16} className="inline-icon text-success" />
                    <span>
                      <strong>Detected Risk vs. Authenticity:</strong> No obvious scam rules
                      triggered, but this does <strong>not</strong> guarantee the offer is genuine.
                      Verify the company website, recruiter email, and careers page below.
                    </span>
                  </>
                ) : outcome.level === 'medium' ? (
                  <>
                    <AlertTriangle size={16} className="inline-icon text-warning" />
                    <span>
                      <strong>Action Needed:</strong> One or more suspicious signals were found. Do
                      not share sensitive documents or pay fees before completing verification.
                    </span>
                  </>
                ) : (
                  <>
                    <ShieldAlert size={16} className="inline-icon text-danger" />
                    <span>
                      <strong>Strong Scam Indicators Detected:</strong> Multiple high-risk patterns
                      commonly used in fake internship and job scams appeared in this offer.
                    </span>
                  </>
                )}
              </p>
            </div>
          </section>

          <ExplainableHighlights
            text={currentScan.text}
            spans={currentScan.analysis.highlightSpans}
            indicators={currentScan.analysis.indicators}
          />

          <CompanyVerificationPanel
            entities={currentScan.analysis.entities}
            verification={currentScan.verification}
            isVerifying={isVerifying}
            onReverify={handleReverify}
          />

          <VerificationChecklist
            checklist={currentScan.checklist}
            onUpdateItem={handleChecklistChange}
          />

          <RiskBreakdown analysis={currentScan.analysis} />
        </div>
      )}
    </div>
  );
}
