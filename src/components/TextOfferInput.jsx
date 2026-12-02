import React from 'react';
import { Search, Trash2, Loader2, Sparkles } from 'lucide-react';
import { SAMPLE_OFFERS } from '../data/sampleOffers.js';

export default function TextOfferInput({ text, setText, onAnalyze, isAnalyzing }) {
  return (
    <div className="scanner-input-panel">
      <div className="sample-presets-bar">
        <span className="sample-presets-label">
          <Sparkles size={14} className="text-accent" />
          Try an example:
        </span>
        <div className="sample-presets-list">
          {SAMPLE_OFFERS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              className="chip-btn"
              onClick={() => setText(sample.text)}
              title={sample.description}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        className="offer-textarea"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste your suspicious internship or job offer here..."
        rows={11}
        aria-label="Suspicious internship or job offer text"
      />

      <div className="input-actions-row">
        <span className="input-meta">
          {text.trim()
            ? `${text.trim().split(/\s+/).length} words • ${text.length} characters`
            : 'Paste an email, WhatsApp/Telegram message, LinkedIn DM, or offer letter.'}
        </span>

        <div className="action-buttons">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setText('')}
            disabled={!text || isAnalyzing}
          >
            <Trash2 size={15} />
            <span>Clear</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onAnalyze(text, 'text')}
            disabled={!text.trim() || isAnalyzing}
          >
            {isAnalyzing ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
            <span>{isAnalyzing ? 'Analysing...' : 'Analyse Offer'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
