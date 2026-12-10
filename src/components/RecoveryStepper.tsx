import React from 'react';
import { Check } from 'lucide-react';
import type { RecoveryStage } from '../types/reclaim';

interface RecoveryStepperProps {
  currentStage: RecoveryStage;
}

const STEPS: Array<{ key: RecoveryStage; label: string; caption: string }> = [
  { key: 'possible_match', label: 'Possible match', caption: 'Visual & timing overlap' },
  { key: 'ownership_check', label: 'Ownership check', caption: 'Private clues verified' },
  { key: 'handoff_planned', label: 'Handoff planned', caption: 'Safe public meetup' },
  { key: 'returned', label: 'Returned', caption: 'Item back with owner' },
];

export const RecoveryStepper: React.FC<RecoveryStepperProps> = ({ currentStage }) => {
  const order: RecoveryStage[] = [
    'possible_match',
    'ownership_check',
    'handoff_planned',
    'returned',
  ];
  const currentIdx = order.indexOf(currentStage);

  if (currentStage === 'cancelled') {
    return (
      <div className="stepper-cancelled" role="status">
        Claim paused or closed — private details remain protected.
      </div>
    );
  }

  return (
    <ol className="recovery-stepper" aria-label="Recovery progress">
      {STEPS.map((step, index) => {
        const isDone = index < currentIdx || (currentStage === 'returned' && index === 3);
        const isCurrent = index === currentIdx && currentStage !== 'returned';
        return (
          <li
            key={step.key}
            className={`stepper-item ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <div className="stepper-node" aria-hidden="true">
              {isDone ? <Check size={14} strokeWidth={2.5} /> : <span>{index + 1}</span>}
            </div>
            <div className="stepper-copy">
              <div className="stepper-label">{step.label}</div>
              <div className="stepper-caption">{step.caption}</div>
            </div>
          </li>
        );
      })}
    </ol>
  );
};
