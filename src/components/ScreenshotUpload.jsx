import React, { useEffect, useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Loader2, Trash2, Search, AlertCircle, Sparkles } from 'lucide-react';
import Tesseract from 'tesseract.js';

const ACCEPTED_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const ACCEPTED_EXT = /\.(jpe?g|png|webp)$/i;

export default function ScreenshotUpload({ onAnalyze, isAnalyzing }) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [fileMeta, setFileMeta] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatus, setOcrStatus] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [ocrError, setOcrError] = useState('');
  const [extractedText, setExtractedText] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateFile = (file) => {
    if (!file) return 'No file selected.';
    const validType = ACCEPTED_TYPES.has(file.type) || ACCEPTED_EXT.test(file.name);
    if (!validType) {
      return 'Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP screenshot.';
    }
    if (file.size > 15 * 1024 * 1024) {
      return 'File is larger than 15 MB. Please upload a smaller screenshot.';
    }
    return '';
  };

  const runOcr = async (file) => {
    setIsExtracting(true);
    setOcrError('');
    setOcrProgress(0);
    setOcrStatus('Initializing Tesseract OCR...');

    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: (info) => {
          if (info.status) {
            setOcrStatus(
              info.status === 'recognizing text'
                ? 'Extracting text from screenshot...'
                : info.status
            );
          }
          if (typeof info.progress === 'number') {
            setOcrProgress(Math.round(info.progress * 100));
          }
        },
      });

      const text = (result?.data?.text || '').trim();
      setExtractedText(text);
      if (!text) {
        setOcrError(
          'No readable text was detected in this image. You can still type or paste the message below.'
        );
      }
    } catch (err) {
      setOcrError(
        `OCR extraction failed (${err?.message || 'unexpected error'}). You can paste the message manually below.`
      );
    } finally {
      setIsExtracting(false);
      setOcrStatus('');
    }
  };

  const handleFile = (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setOcrError(validationError);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl(nextUrl);
    setFileMeta({
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
    });
    setExtractedText('');
    runOcr(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleClear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl('');
    setFileMeta(null);
    setExtractedText('');
    setOcrError('');
    setOcrProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="scanner-input-panel">
      {!previewUrl ? (
        <div
          className={`dropzone ${isDragging ? 'dragging' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <div className="dropzone-icon">
            <Upload size={26} />
          </div>
          <h4>Drag & drop a job or internship screenshot</h4>
          <p>Supports JPG, JPEG, PNG, and WEBP. Text extraction runs locally in your browser.</p>
          <span className="btn btn-secondary btn-sm">Choose Screenshot</span>
        </div>
      ) : (
        <div className="ocr-workspace">
          <div className="ocr-preview-card">
            <div className="ocr-preview-header">
              <div className="ocr-file-info">
                <ImageIcon size={16} className="text-accent" />
                <span className="file-name">{fileMeta?.name}</span>
                <span className="file-size">{fileMeta?.sizeKb} KB</span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleClear}
                disabled={isExtracting}
              >
                <Trash2 size={14} />
                Remove
              </button>
            </div>
            <div className="ocr-image-frame">
              <img src={previewUrl} alt="Uploaded offer screenshot preview" />
            </div>
          </div>

          <div className="ocr-text-card">
            <div className="ocr-text-header">
              <div>
                <h4>Extracted Offer Text</h4>
                <p>Review and correct any OCR typos before running the analysis.</p>
              </div>
              {isExtracting && (
                <span className="ocr-status-pill">
                  <Loader2 size={14} className="spin" />
                  <span>{ocrProgress}%</span>
                </span>
              )}
            </div>

            {isExtracting && (
              <div className="progress-wrap" aria-live="polite">
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${ocrProgress}%` }} />
                </div>
                <span className="progress-label">{ocrStatus || 'Processing image...'}</span>
              </div>
            )}

            <textarea
              className="offer-textarea offer-textarea-compact"
              value={extractedText}
              onChange={(e) => setExtractedText(e.target.value)}
              placeholder={
                isExtracting
                  ? 'Extracting text from screenshot...'
                  : 'Extracted text will appear here. You can edit it before analysing.'
              }
              rows={9}
              disabled={isExtracting}
            />

            <div className="input-actions-row">
              <div className="input-meta">
                <Sparkles size={14} className="text-accent" />
                <span>{extractedText.length} characters ready for inspection</span>
              </div>
              <div className="action-buttons">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleClear}
                  disabled={isExtracting || isAnalyzing}
                >
                  Clear
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onAnalyze(extractedText, 'screenshot')}
                  disabled={isExtracting || isAnalyzing || !extractedText.trim()}
                >
                  {isAnalyzing ? <Loader2 size={16} className="spin" /> : <Search size={16} />}
                  <span>{isAnalyzing ? 'Analysing...' : 'Analyse Offer'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {ocrError && (
        <div className="inline-alert inline-alert-warning" role="alert">
          <AlertCircle size={16} />
          <span>{ocrError}</span>
        </div>
      )}
    </div>
  );
}
