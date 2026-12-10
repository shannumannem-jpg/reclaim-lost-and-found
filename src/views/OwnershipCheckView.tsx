import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  EyeOff,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { ItemArtwork } from '../components/ItemArtwork';
import { RecoveryStepper } from '../components/RecoveryStepper';
import type { ClaimAnswer, ClaimCase, ReportItem, ViewRoute } from '../types/reclaim';

interface OwnershipCheckViewProps {
  item: ReportItem;
  sourceReportId?: string;
  onBack: () => void;
  onSubmitClaim: (newCase: ClaimCase) => void;
  onNavigate: (route: ViewRoute) => void;
}

export const OwnershipCheckView: React.FC<OwnershipCheckViewProps> = ({
  item,
  sourceReportId,
  onBack,
  onSubmitClaim,
  onNavigate,
}) => {
  const questions =
    item.verificationQuestions.length > 0
      ? item.verificationQuestions
      : [
          {
            id: 'q-default-1',
            prompt: 'Describe any hidden mark, tag, sticker, or inside item not shown publicly.',
            expectedClue: item.privateClues[0] ?? 'Hidden identifying detail',
          },
        ];

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [extraProof, setExtraProof] = useState('');
  const [error, setError] = useState('');
  const [showSafetyBox, setShowSafetyBox] = useState(false);
  const [safetySubmitted, setSafetySubmitted] = useState(false);

  const handleFillSampleAnswers = () => {
    const prefilled: Record<string, string> = {};
    questions.forEach((q) => {
      prefilled[q.id] = q.expectedClue;
    });
    setAnswers(prefilled);
    setExtraProof('I can also describe the exact pocket wear if helpful.');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const missing = questions.some((q) => !(answers[q.id] ?? '').trim());
    if (missing) {
      setError('Please answer each private question so the finder can verify ownership.');
      return;
    }

    const formattedAnswers: ClaimAnswer[] = questions.map((q) => ({
      questionId: q.id,
      prompt: q.prompt,
      answer: (answers[q.id] ?? '').trim(),
    }));

    const newCase: ClaimCase = {
      id: `case-${Date.now()}`,
      targetReportId: item.id,
      sourceReportId,
      stage: 'ownership_check',
      answers: formattedAnswers,
      extraProof: extraProof.trim(),
      finderDecision: 'pending',
      messages: [
        {
          id: `msg-sys-${Date.now()}`,
          sender: 'system',
          authorLabel: 'Reclaim Privacy Guard',
          text: 'Private ownership answers sent. Your name, phone number, and address stay hidden while the finder reviews your clues.',
          timeLabel: 'Just now',
        },
      ],
      updatedAtLabel: 'Just now',
    };

    onSubmitClaim(newCase);
  };

  return (
    <div className="ownership-view">
      <div className="container ownership-container">
        <div className="detail-top-bar">
          <button type="button" className="back-link" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to item details</span>
          </button>
          <span className="detail-code-label">Private check · {item.code}</span>
        </div>

        <RecoveryStepper currentStage="ownership_check" />

        <div className="ownership-grid">
          <form className="ownership-form-card" onSubmit={handleSubmit} noValidate>
            <div className="form-header">
              <div className="eyebrow-pill">
                <Lock size={14} />
                <span>Private ownership verification</span>
              </div>
              <h1 className="form-title">Answer private questions for {item.title}</h1>
              <p className="form-subtitle">
                These details were kept off public pages. Only the finder sees your answers—without
                any personal contact details.
              </p>
            </div>

            <div className="sample-helper-bar">
              <span>Testing this prototype?</span>
              <button
                type="button"
                className="text-link-btn"
                onClick={handleFillSampleAnswers}
              >
                Use matching owner clues
              </button>
            </div>

            {questions.map((q, idx) => (
              <div key={q.id} className="field-group question-card">
                <label htmlFor={`answer-${q.id}`} className="field-label">
                  Question {idx + 1}: {q.prompt} <span className="req">*</span>
                </label>
                <textarea
                  id={`answer-${q.id}`}
                  rows={2}
                  className="textarea-input"
                  value={answers[q.id] ?? ''}
                  onChange={(e) => {
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }));
                    setError('');
                  }}
                  placeholder="Describe the private detail as you remember it..."
                />
              </div>
            ))}

            <div className="field-group">
              <label htmlFor="extra-proof" className="field-label">
                Anything else that confirms it’s yours? (optional)
              </label>
              <input
                id="extra-proof"
                type="text"
                className="text-input"
                value={extraProof}
                onChange={(e) => setExtraProof(e.target.value)}
                placeholder="e.g. Approximate contents, small scratch, custom tag..."
              />
            </div>

            {error && (
              <p className="field-error" role="alert">
                <AlertCircle size={15} /> {error}
              </p>
            )}

            <div className="privacy-reassurance">
              <ShieldCheck size={17} />
              <span>
                You can cancel this claim at any time. Never send money or share home addresses
                during verification.
              </span>
            </div>

            <div className="ownership-actions">
              <button type="submit" className="btn btn-primary btn-lg">
                Send private answers for review
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onNavigate({ name: 'item-detail', itemId: item.id, sourceReportId })}
              >
                Cancel claim
              </button>
            </div>
          </form>

          <aside className="ownership-sidebar">
            <div className="sidebar-item-summary">
              <div className="sidebar-thumb">
                <ItemArtwork
                  itemId={item.id}
                  category={item.category}
                  photoUrl={item.photoUrl}
                  alt={item.photoAlt}
                />
              </div>
              <h2 className="sidebar-item-title">{item.title}</h2>
              <p className="sidebar-item-meta">
                {item.approxArea} · {item.dateLabel}
              </p>
              <div className="mock-hidden-pill">
                <EyeOff size={13} />
                <span>Finder clue answers stay hidden</span>
              </div>
            </div>

            <div className="sidebar-safety-card">
              <h3>What happens next?</h3>
              <ol className="next-steps-list">
                <li>The finder compares your private answers against the item.</li>
                <li>If they match, safe in-app messaging opens for both of you.</li>
                <li>You agree on a daytime public spot—never a home address.</li>
              </ol>

              <button
                type="button"
                className="text-link-btn muted-link"
                onClick={() => setShowSafetyBox((v) => !v)}
              >
                <AlertTriangle size={14} />
                <span>Report suspicious behavior</span>
              </button>

              {showSafetyBox && (
                <div className="safety-mini-box" role="status">
                  {safetySubmitted ? (
                    <p>Safety report logged. Your claim will not proceed unless you choose.</p>
                  ) : (
                    <>
                      <p>If anyone asks for a reward fee or off-platform link, pause immediately.</p>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSafetySubmitted(true)}
                      >
                        Log safety alert
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
