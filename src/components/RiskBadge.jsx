import React from 'react';
import { ShieldAlert, AlertTriangle, ShieldCheck, CheckCircle2, XCircle, HelpCircle, MinusCircle } from 'lucide-react';

export function RiskBadge({ level, label }) {
  const normalized = (level || 'low').toLowerCase();
  const config = {
    high: { cls: 'badge badge-danger', icon: ShieldAlert, defaultText: 'High Risk' },
    medium: { cls: 'badge badge-warning', icon: AlertTriangle, defaultText: 'Medium Risk' },
    low: { cls: 'badge badge-success', icon: ShieldCheck, defaultText: 'Low Risk' },
  }[normalized] || { cls: 'badge badge-neutral', icon: HelpCircle, defaultText: label || 'Unknown' };

  const Icon = config.icon;
  return (
    <span className={config.cls}>
      <Icon size={14} />
      <span>{label || config.defaultText}</span>
    </span>
  );
}

export function VerificationStatusBadge({ status }) {
  const config = {
    Verified: { cls: 'badge badge-success', icon: CheckCircle2 },
    Mismatch: { cls: 'badge badge-danger', icon: XCircle },
    'Not Verified': { cls: 'badge badge-warning', icon: MinusCircle },
    'Unable to Check': { cls: 'badge badge-neutral', icon: HelpCircle },
  }[status] || { cls: 'badge badge-neutral', icon: HelpCircle };

  const Icon = config.icon;
  return (
    <span className={config.cls}>
      <Icon size={14} />
      <span>{status}</span>
    </span>
  );
}
