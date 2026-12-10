import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Lock,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { ItemArtwork } from '../components/ItemArtwork';
import { RecoveryStepper } from '../components/RecoveryStepper';
import { SAFE_HANDOFF_SPOTS } from '../data/sampleData';
import type { ClaimCase, ReportItem, ViewRoute } from '../types/reclaim';

interface RecoveryProgressViewProps {
  activeCase: ClaimCase;
  allCases: ClaimCase[];
  reports: ReportItem[];
  onUpdateCase: (updated: ClaimCase) => void;
  onSelectCase: (caseId: string) => void;
  onNavigate: (route: ViewRoute) => void;
}

export const RecoveryProgressView: React.FC<RecoveryProgressViewProps> = ({
  activeCase,
  allCases,
  reports,
  onUpdateCase,
  onSelectCase,
  onNavigate,
}) => {
  const item = reports.find((r) => r.id === activeCase.targetReportId);
  const [rolePreview, setRolePreview] = useState<'claimant' | 'finder'>(
    activeCase.stage === 'ownership_check' ? 'finder' : 'claimant'
  );
  const [messageText, setMessageText] = useState('');
  const [selectedSpot, setSelectedSpot] = useState(
    activeCase.handoff?.spotName ?? SAFE_HANDOFF_SPOTS[0].name
  );
  const [handoffDate, setHandoffDate] = useState(
    activeCase.handoff?.dateLabel ?? 'Dec 11 (Tomorrow)'
  );
  const [handoffTime, setHandoffTime] = useState(
    activeCase.handoff?.timeWindow ?? '12:30 PM – 12:45 PM'
  );
  const [showSafetyPanel, setShowSafetyPanel] = useState(false);
  const [safetyReason, setSafetyReason] = useState('');
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!item) {
    return (
      <div className="container">
        <p>Case item not found.</p>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate({ name: 'home' })}>
          Return home
        </button>
      </div>
    );
  }

  const handleFinderApprove = () => {
    const chosenSpot =
      SAFE_HANDOFF_SPOTS.find((s) => s.zone === item.areaZone) ?? SAFE_HANDOFF_SPOTS[0];
    onUpdateCase({
      ...activeCase,
      stage: 'handoff_planned',
      finderDecision: 'approved',
      handoff: activeCase.handoff ?? {
        spotName: chosenSpot.name,
        spotNote: chosenSpot.note,
        dateLabel: 'Dec 11 (Tomorrow)',
        timeWindow: '12:30 PM – 12:45 PM',
        agreedByClaimant: false,
        agreedByFinder: true,
      },
      messages: [
        ...activeCase.messages,
        {
          id: `msg-approve-${Date.now()}`,
          sender: 'system',
          authorLabel: 'Reclaim Privacy Guard',
          text: 'Ownership confirmed by the finder. Choose a staffed, well-lit public location below to plan the handoff.',
          timeLabel: 'Just now',
        },
      ],
      updatedAtLabel: 'Just now',
    });
    setSelectedSpot(chosenSpot.name);
    setRolePreview('claimant');
  };

  const handleFinderAskMore = () => {
    onUpdateCase({
      ...activeCase,
      finderDecision: 'needs_clarification',
      messages: [
        ...activeCase.messages,
        {
          id: `msg-clarify-${Date.now()}`,
          sender: 'finder',
          authorLabel: `Finder (${item.code})`,
          text: 'Your first clue is close—could you share one extra detail about what was inside or any small scuff?',
          timeLabel: 'Just now',
        },
      ],
      updatedAtLabel: 'Just now',
    });
    setRolePreview('claimant');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = messageText.trim();
    if (!clean) return;
    onUpdateCase({
      ...activeCase,
      messages: [
        ...activeCase.messages,
        {
          id: `msg-${Date.now()}`,
          sender: rolePreview,
          authorLabel: rolePreview === 'claimant' ? 'Owner (You)' : `Finder (${item.code})`,
          text: clean,
          timeLabel: 'Just now',
        },
      ],
      updatedAtLabel: 'Just now',
    });
    setMessageText('');
  };

  const handleSaveHandoff = (e: React.FormEvent) => {
    e.preventDefault();
    const spotObj = SAFE_HANDOFF_SPOTS.find((s) => s.name === selectedSpot);
    onUpdateCase({
      ...activeCase,
      handoff: {
        spotName: selectedSpot,
        spotNote: spotObj?.note ?? 'Well-lit public daytime meeting spot.',
        dateLabel: handoffDate,
        timeWindow: handoffTime,
        agreedByClaimant: true,
        agreedByFinder: true,
      },
      messages: [
        ...activeCase.messages,
        {
          id: `msg-plan-${Date.now()}`,
          sender: 'system',
          authorLabel: 'Handoff plan updated',
          text: `Public meetup set: ${selectedSpot}, ${handoffDate} (${handoffTime}).`,
          timeLabel: 'Just now',
        },
      ],
      updatedAtLabel: 'Just now',
    });
  };

  const handleMarkReturned = () => {
    onUpdateCase({
      ...activeCase,
      stage: 'returned',
      messages: [
        ...activeCase.messages,
        {
          id: `msg-done-${Date.now()}`,
          sender: 'system',
          authorLabel: 'Reclaim',
          text: 'Marked as returned! Private answers and temporary messaging are now archived.',
          timeLabel: 'Just now',
        },
      ],
      updatedAtLabel: 'Just now',
    });
  };

  const handleCancelCase = () => {
    onUpdateCase({
      ...activeCase,
      stage: 'cancelled',
      finderDecision: 'declined',
      messages: [
        ...activeCase.messages,
        {
          id: `msg-cancel-${Date.now()}`,
          sender: 'system',
          authorLabel: 'Reclaim',
          text: 'Claim cancelled. Personal details remain private and the listing remains open.',
          timeLabel: 'Just now',
        },
      ],
      updatedAtLabel: 'Just now',
    });
    setConfirmCancel(false);
  };

  return (
    <div className="recovery-view">
      <div className="container recovery-container">
        <div className="detail-top-bar">
          <button
            type="button"
            className="back-link"
            onClick={() => onNavigate({ name: 'search', initialType: 'all' })}
          >
            <ArrowLeft size={16} />
            <span>Browse reports</span>
          </button>

          {allCases.length > 1 && (
            <div className="case-switcher">
              <label htmlFor="case-select" className="case-switch-label">
                Case:
              </label>
              <select
                id="case-select"
                className="select-compact"
                value={activeCase.id}
                onChange={(e) => onSelectCase(e.target.value)}
              >
                {allCases.map((c) => {
                  const r = reports.find((rep) => rep.id === c.targetReportId);
                  return (
                    <option key={c.id} value={c.id}>
                      {r ? `${r.code} · ${r.title}` : c.id}
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        <RecoveryStepper currentStage={activeCase.stage} />

        {/* Returned celebration state */}
        {activeCase.stage === 'returned' && (
          <section className="returned-banner" role="status">
            <CheckCircle2 size={26} />
            <div>
              <h1>Reunited &amp; returned</h1>
              <p>
                {item.title} ({item.code}) has been safely returned. Thank you for verifying
                privately and meeting in a public space.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate({ name: 'home' })}
            >
              Back to Home
            </button>
          </section>
        )}

        {/* Cancelled state */}
        {activeCase.stage === 'cancelled' && (
          <section className="cancelled-banner" role="status">
            <XCircle size={24} />
            <div>
              <h1>Claim closed</h1>
              <p>
                This ownership check was cancelled. No contact details were shared, and the report
                stays active for the true owner.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => onNavigate({ name: 'search', initialType: 'all' })}
            >
              Return to search
            </button>
          </section>
        )}

        <div className="recovery-grid">
          {/* Main column: Review / Handoff / Safe Messages */}
          <div className="recovery-main-col">
            {/* Prototype perspective switcher */}
            {activeCase.stage !== 'returned' && activeCase.stage !== 'cancelled' && (
              <div className="role-preview-bar" role="region" aria-label="Prototype perspective">
                <div className="role-preview-text">
                  <Eye size={15} />
                  <span>
                    <strong>Prototype view:</strong> Switch perspective to test both sides without
                    exposing personal contact info.
                  </span>
                </div>
                <div className="segmented-control">
                  <button
                    type="button"
                    className={`seg-btn ${rolePreview === 'claimant' ? 'is-active' : ''}`}
                    onClick={() => setRolePreview('claimant')}
                  >
                    Claimant (Owner)
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${rolePreview === 'finder' ? 'is-active' : ''}`}
                    onClick={() => setRolePreview('finder')}
                  >
                    Finder review
                  </button>
                </div>
              </div>
            )}

            {/* Ownership Check review box */}
            {activeCase.stage === 'ownership_check' && (
              <section className="recovery-card">
                <div className="card-head-row">
                  <h2>
                    {rolePreview === 'finder'
                      ? 'Private verification review (Finder view)'
                      : 'Private answers submitted — awaiting review'}
                  </h2>
                  <span className="status-pill status-pending">Ownership check</span>
                </div>

                {rolePreview === 'finder' ? (
                  <>
                    <p className="recovery-intro">
                      Compare the claimant’s private answers against the clues you withheld. Their
                      phone number, email, and address are hidden.
                    </p>
                    <div className="clue-compare-list">
                      {activeCase.answers.map((ans, idx) => {
                        const expected = item.verificationQuestions[idx]?.expectedClue ?? item.privateClues[idx];
                        return (
                          <div key={ans.questionId} className="clue-compare-card">
                            <div className="clue-q">{ans.prompt}</div>
                            <div className="clue-pair-grid">
                              <div>
                                <span className="clue-side-label">Claimant wrote</span>
                                <p className="clue-side-val">“{ans.answer}”</p>
                              </div>
                              <div>
                                <span className="clue-side-label">Your hidden clue</span>
                                <p className="clue-side-val clue-expected">
                                  {expected ?? 'Private note'}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                      {activeCase.extraProof && (
                        <div className="extra-proof-note">
                          <strong>Additional note from claimant:</strong> {activeCase.extraProof}
                        </div>
                      )}
                    </div>

                    <div className="finder-decision-actions">
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleFinderApprove}
                      >
                        <CheckCircle2 size={16} />
                        <span>Confirm ownership &amp; plan handoff</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={handleFinderAskMore}
                      >
                        Ask a clarifying question
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={handleCancelCase}
                      >
                        Decline claim
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="claimant-wait-box">
                    <p>
                      The finder is comparing your answers privately. You can switch to{' '}
                      <strong>Finder review</strong> above to simulate approving the match, or send
                      a clarifying note in safe messaging below.
                    </p>
                    <div className="submitted-answers-recap">
                      {activeCase.answers.map((ans) => (
                        <div key={ans.questionId} className="recap-row">
                          <span className="recap-q">{ans.prompt}</span>
                          <span className="recap-a">“{ans.answer}”</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Handoff Plan section */}
            {(activeCase.stage === 'handoff_planned' || activeCase.stage === 'returned') && (
              <section className="recovery-card">
                <div className="card-head-row">
                  <h2>Safe public handoff plan</h2>
                  <span className="status-pill status-ready">
                    {activeCase.stage === 'returned' ? 'Completed' : 'Handoff planned'}
                  </span>
                </div>
                <p className="recovery-intro">
                  Meet during daylight in a staffed or busy public place. Never share home
                  addresses or pay fees to recover belongings.
                </p>

                {activeCase.handoff && (
                  <div className="agreed-handoff-box">
                    <div className="agreed-spot">
                      <MapPin size={18} />
                      <div>
                        <strong>{activeCase.handoff.spotName}</strong>
                        <p>{activeCase.handoff.spotNote}</p>
                        <p className="agreed-time">
                          {activeCase.handoff.dateLabel} · {activeCase.handoff.timeWindow}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {activeCase.stage === 'handoff_planned' && (
                  <form className="handoff-form" onSubmit={handleSaveHandoff}>
                    <div className="field-group">
                      <label htmlFor="handoff-spot" className="field-label">
                        Suggested public meeting place
                      </label>
                      <select
                        id="handoff-spot"
                        className="select-input"
                        value={selectedSpot}
                        onChange={(e) => setSelectedSpot(e.target.value)}
                      >
                        {SAFE_HANDOFF_SPOTS.map((spot) => (
                          <option key={spot.name} value={spot.name}>
                            {spot.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field-row-2">
                      <div className="field-group">
                        <label htmlFor="handoff-date" className="field-label">
                          Day
                        </label>
                        <input
                          id="handoff-date"
                          type="text"
                          className="text-input"
                          value={handoffDate}
                          onChange={(e) => setHandoffDate(e.target.value)}
                        />
                      </div>
                      <div className="field-group">
                        <label htmlFor="handoff-window" className="field-label">
                          Daytime window
                        </label>
                        <input
                          id="handoff-window"
                          type="text"
                          className="text-input"
                          value={handoffTime}
                          onChange={(e) => setHandoffTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="handoff-btn-row">
                      <button type="submit" className="btn btn-secondary">
                        Update handoff plan
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleMarkReturned}
                      >
                        <CheckCircle2 size={16} />
                        <span>Confirm item returned</span>
                      </button>
                    </div>
                  </form>
                )}
              </section>
            )}

            {/* Safe in-app messaging */}
            <section className="recovery-card" aria-label="Safe in-app messaging">
              <div className="card-head-row">
                <h2>
                  <MessageSquare size={18} />
                  <span>Safe in-app messages</span>
                </h2>
                <span className="privacy-chip">
                  <Lock size={12} /> Identities protected
                </span>
              </div>

              <div className="message-thread">
                {activeCase.messages.map((msg) => (
                  <div key={msg.id} className={`msg-bubble msg-${msg.sender}`}>
                    <div className="msg-meta">
                      <strong>{msg.authorLabel}</strong>
                      <span>{msg.timeLabel}</span>
                    </div>
                    <p>{msg.text}</p>
                  </div>
                ))}
              </div>

              {activeCase.stage !== 'returned' && activeCase.stage !== 'cancelled' && (
                <form className="message-compose" onSubmit={handleSendMessage}>
                  <label htmlFor="safe-msg-input" className="sr-only">
                    Send a safe message
                  </label>
                  <input
                    id="safe-msg-input"
                    type="text"
                    className="text-input"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder={`Message as ${
                      rolePreview === 'claimant' ? 'Owner' : 'Finder'
                    } (keep personal phone/address private)...`}
                  />
                  <button type="submit" className="btn btn-primary">
                    <Send size={15} />
                    <span>Send</span>
                  </button>
                </form>
              )}
            </section>
          </div>

          {/* Right sidebar: Item summary + Safety controls */}
          <aside className="recovery-sidebar">
            <div className="sidebar-item-summary">
              <div className="sidebar-thumb">
                <ItemArtwork
                  itemId={item.id}
                  category={item.category}
                  photoUrl={item.photoUrl}
                  alt={item.photoAlt}
                />
              </div>
              <span className="type-tag type-found">
                {item.code} · {item.areaZone}
              </span>
              <h3 className="sidebar-item-title">{item.title}</h3>
              <p className="sidebar-item-meta">{item.dateLabel}</p>
              <button
                type="button"
                className="btn btn-outline btn-sm btn-full"
                onClick={() => onNavigate({ name: 'item-detail', itemId: item.id })}
              >
                View public listing
              </button>
            </div>

            <div className="sidebar-safety-card">
              <div className="shield-head">
                <ShieldCheck size={16} />
                <span>Safety &amp; claim controls</span>
              </div>
              <p className="safety-copy">
                Only meet in staffed, well-lit public areas. Reclaim never asks for finder fees.
              </p>

              {activeCase.stage !== 'returned' && activeCase.stage !== 'cancelled' && (
                <div className="safety-actions-stack">
                  {!confirmCancel ? (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm btn-full"
                      onClick={() => setConfirmCancel(true)}
                    >
                      Cancel this claim
                    </button>
                  ) : (
                    <div className="confirm-cancel-box" role="alertdialog" aria-label="Confirm cancel">
                      <p>Cancel this recovery check and close messaging?</p>
                      <div className="confirm-cancel-btns">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={handleCancelCase}
                        >
                          Yes, cancel claim
                        </button>
                        <button
                          type="button"
                          className="text-link-btn"
                          onClick={() => setConfirmCancel(false)}
                        >
                          Keep open
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    className="text-link-btn muted-link"
                    onClick={() => setShowSafetyPanel((v) => !v)}
                  >
                    <AlertTriangle size={14} />
                    <span>Report suspicious behavior</span>
                  </button>

                  {showSafetyPanel && (
                    <div className="safety-mini-box">
                      {safetyReason === 'SENT' ? (
                        <p role="status">
                          Report logged. Messaging is paused until reviewed—do not meet if you feel
                          unsafe.
                        </p>
                      ) : (
                        <>
                          <input
                            type="text"
                            className="text-input"
                            value={safetyReason}
                            onChange={(e) => setSafetyReason(e.target.value)}
                            placeholder="Describe concern (e.g. fee requested)"
                          />
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSafetyReason('SENT')}
                          >
                            Submit safety report
                          </button>
                        </>
                      )}
                    </div>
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
