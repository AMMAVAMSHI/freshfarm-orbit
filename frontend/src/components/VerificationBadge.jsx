import React from 'react';
import { getVerificationConfig } from '../utils/freshness';

export default function VerificationBadge({ status }) {
  const cfg = getVerificationConfig(status);
  return <span className={`badge ${cfg.className}`}>{cfg.label}</span>;
}
