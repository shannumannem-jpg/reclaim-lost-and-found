import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  EyeOff,
  Lock,
  MapPin,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { ItemArtwork } from '../components/ItemArtwork';
import { CATEGORY_LABELS } from '../data/sampleData';
import type { ClaimCase, ReportItem, ViewRoute } from '../types/reclaim';
import { compareReports } from '../utils/matching';

interface ItemDetailViewProps {
  item: ReportItem;
  reports: ReportItem[];
  cases: ClaimCase[];
  sourceReportId?: string;
  onBack: () => void;
  onNavigate: (route: ViewRoute) => void;
}

export const ItemDetailView: React.FC<ItemDetailViewProps> = ({
  item,
  reports,
  cases,
  sourceReportId,
  onBack,
  onNavigate,
}) => {
  const [flagged, setFlagged] = useState(false);
  const [flagReason, setFlagReason] = useState('');

  const sourceReport =
    reports.find((r) => r.id === sourceReportId) ??
    (item.id === 'found-navy-backpack'
      ? reports.find((r) => r.id === 'lost-navy-backpack')
      : undefined);

  const matchComparison =
    sourceReport && sourceReport.id !== item.id ? compareReports(sourceReport, item) : null;

  const existingCase = cases.find(
    (c) => c.targetReportId === item.id && c.stage !== 'cancelled'
  );

  return (
    <div className="detail-view">
      <div className="container detail-container">
        <div className="detail-top-bar">
          <button type="button" className="back-link" onClick={onBack}>
            <ArrowLeft size={16} />
            <span>Back to results</span>
          </button>
          <span className="detail-code-label">Report {item.code}</span>
        </div>

        <div className="detail-grid">
          {/* Left column: Photo + Privacy shield */}
          <div className="detail-media-col">
            <div className="detail-artwork-card">
              <ItemArtwork
                itemId={item.id}
                category={item.category}
                photoUrl={item.photoUrl}
                alt={item.photoAlt}
              />
            </div>

            <div className="privacy-shield-card">
              <div className="shield-head">
                <Lock size={16} />
                <span>Protected privacy details</span>
              </div>
              <p className="shield-body">{item.withheldSummary}.</p>
              <ul className="shield-list">
                <li>Exact street address and home location are never shown.</li>
                <li>Personal phone number and email remain hidden.</li>
                <li>Verification clues stay locked until a private check begins.</li>
              </ul>
            </div>
          </div>

          {/* Right column: Public details, AI match context, and next step */}
          <div className="detail-info-col">
            <div className="detail-header">
              <div className="card-meta-row">
                <span className={`type-tag type-${item.type}`}>
                  {item.type === 'found' ? 'Found item' : 'Lost item'}
                </span>
                <span className="cat-label">{CATEGORY_LABELS[item.category]}</span>
              </div>
              <h1 className="detail-title">{item.title}</h1>
              <p className="detail-alias">
                {item.reporterAlias} · {item.createdAtLabel}
              </p>
            </div>

            <div className="detail-facts-grid">
              <div className="fact-box">
                <span className="fact-label">
                  <MapPin size={14} /> Approximate area
                </span>
                <span className="fact-value">{item.approxArea}</span>
              </div>
              <div className="fact-box">
                <span className="fact-label">
                  <Calendar size={14} /> Approximate timing
                </span>
                <span className="fact-value">{item.dateLabel}</span>
              </div>
              <div className="fact-box">
                <span className="fact-label">Color</span>
                <span className="fact-value">{item.color}</span>
              </div>
              <div className="fact-box">
                <span className="fact-label">Material / style</span>
                <span className="fact-value">{item.brandOrMaterial}</span>
              </div>
            </div>

            <section className="detail-section">
              <h2 className="detail-subheading">Public description</h2>
              <p className="detail-desc">{item.description}</p>
              <div className="detail-tags">
                {item.visibleFeatures.map((feat) => (
                  <span key={feat} className="detail-feature-pill">
                    {feat}
                  </span>
                ))}
              </div>
            </section>

            {/* AI comparison block if matched against a report */}
            {matchComparison && (
              <section className="detail-ai-card" aria-label="AI match analysis">
                <div className="detail-ai-head">
                  <span className="preview-label">
                    <Sparkles size={15} />
                    Compared with {sourceReport?.code} ({sourceReport?.title})
                  </span>
                  <ConfidenceBadge confidence={matchComparison.confidence} />
                </div>
                <p className="detail-ai-summary">{matchComparison.summary}</p>
                <div className="signal-pills">
                  {matchComparison.signals.map((sig) => (
                    <span key={`${sig.label}-${sig.detail}`} className={`signal-pill sig-${sig.strength}`}>
                      <strong>{sig.label}:</strong> {sig.detail}
                    </span>
                  ))}
                </div>
                <p className="caution-line">{matchComparison.cautionNote}</p>
              </section>
            )}

            {/* Primary Call to Action */}
            <section className="detail-cta-card">
              {item.type === 'found' ? (
                existingCase ? (
                  <>
                    <div className="cta-copy">
                      <ShieldCheck size={20} className="cta-icon" />
                      <div>
                        <h3>Ownership check in progress</h3>
                        <p>
                          You already have an active recovery thread for this item. Continue where
                          you left off.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-lg"
                      onClick={() => onNavigate({ name: 'recovery', caseId: existingCase.id })}
                    >
                      View recovery progress
                    </button>
                  </>
                ) : (
                  <>
                    <div className="cta-copy">
                      <EyeOff size={20} className="cta-icon" />
                      <div>
                        <h3>Think this might be yours?</h3>
                        <p>
                          Answer {item.verificationQuestions.length || 1} private question(s) about
                          details kept off this page. Your contact info stays hidden.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-lg"
                      onClick={() =>
                        onNavigate({
                          name: 'ownership-check',
                          itemId: item.id,
                          sourceReportId: sourceReport?.id,
                        })
                      }
                    >
                      Start private ownership check
                    </button>
                  </>
                )
              ) : (
                <>
                  <div className="cta-copy">
                    <ShieldCheck size={20} className="cta-icon" />
                    <div>
                      <h3>Did you find this item?</h3>
                      <p>
                        Submit a found report with one private verification detail so the owner can
                        confirm safely.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-lg"
                    onClick={() => onNavigate({ name: 'report-found' })}
                  >
                    Report that I found this
                  </button>
                </>
              )}
            </section>

            {/* Safety reporting */}
            <div className="detail-safety-footer">
              {!flagged ? (
                <button
                  type="button"
                  className="text-link-btn muted-link"
                  onClick={() => setFlagged(true)}
                >
                  <AlertTriangle size={14} />
                  <span>Report suspicious behavior or inaccurate listing</span>
                </button>
              ) : (
                <div className="flag-box" role="region" aria-label="Report suspicious behavior">
                  <label htmlFor="flag-input" className="field-label">
                    What seems suspicious or unsafe?
                  </label>
                  <div className="add-feature-row">
                    <input
                      id="flag-input"
                      type="text"
                      className="text-input"
                      value={flagReason}
                      onChange={(e) => setFlagReason(e.target.value)}
                      placeholder="e.g. Asking for payment, exact address posted, spam..."
                    />
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setFlagReason('Submitted');
                      }}
                    >
                      Submit flag
                    </button>
                    <button
                      type="button"
                      className="text-link-btn"
                      onClick={() => {
                        setFlagged(false);
                        setFlagReason('');
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                  {flagReason === 'Submitted' && (
                    <p className="alert-confirmed-note" role="status">
                      <CheckCircle2 size={14} /> Thank you. Our safety team review flag has been
                      logged for {item.code}.
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
