import React from 'react';
import { getFreshnessConfig } from '../utils/freshness';

export default function FreshnessBadge({ status }) {
  const cfg = getFreshnessConfig(status);
  return <span className={`badge ${cfg.className}`}>{cfg.label}</span>;
}
