import React from 'react';

export default function ScoreGauge({ score = 0, level = 'low' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const colorMap = {
    high: '#EF4444',
    medium: '#F59E0B',
    low: '#22C55E',
  };
  const strokeColor = colorMap[level] || '#4F8CFF';

  return (
    <div className="score-gauge" aria-label={`Illustrative risk score ${clamped} out of 100`}>
      <svg width="136" height="136" viewBox="0 0 136 136">
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="10"
        />
        <circle
          cx="68"
          cy="68"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 68 68)"
          style={{ transition: 'stroke-dashoffset 0.45s ease' }}
        />
      </svg>
      <div className="score-gauge-center">
        <span className="score-value">{clamped}</span>
        <span className="score-max">/ 100</span>
      </div>
    </div>
  );
}
