import React from 'react';
import type { MatchConfidence } from '../types/reclaim';

interface ConfidenceBadgeProps {
  confidence: MatchConfidence;
}

const CONFIDENCE_COPY: Record<MatchConfidence, { label: string; className: string }> = {
  strong: { label: 'Strong possibility', className: 'badge-strong' },
  worth_checking: { label: 'Worth checking', className: 'badge-worth' },
  low: { label: 'Low confidence', className: 'badge-low' },
};

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ confidence }) => {
  const info = CONFIDENCE_COPY[confidence];
  return <span className={`confidence-badge ${info.className}`}>{info.label}</span>;
};
