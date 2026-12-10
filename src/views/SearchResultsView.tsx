import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  Edit3,
  Flag,
  Lock,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { ItemArtwork } from '../components/ItemArtwork';
import { AREA_OPTIONS, CATEGORY_LABELS } from '../data/sampleData';
import type { CategoryId, MatchResult, ReportItem, ReportType, ViewRoute } from '../types/reclaim';
import { compareReports, scoreQueryMatch } from '../utils/matching';

interface SearchResultsViewProps {
  reports: ReportItem[];
  initialQuery?: string;
  initialType?: ReportType | 'all';
  initialCategory?: CategoryId | 'all';
  sourceReportId?: string;
  justSubmitted?: boolean;
  onUpdateReport: (updated: ReportItem) => void;
  onNavigate: (route: ViewRoute) => void;
}

export const SearchResultsView: React.FC<SearchResultsViewProps> = ({
  reports,
  initialQuery = '',
  initialType = 'all',
  initialCategory = 'all',
  sourceReportId,
  justSubmitted = false,
  onUpdateReport,
  onNavigate,
}) => {
  const sourceReport = reports.find((r) => r.id === sourceReportId);

  const [query, setQuery] = useState(initialQuery);
  const [typeFilter, setTypeFilter] = useState<ReportType | 'all'>(
    sourceReport ? (sourceReport.type === 'lost' ? 'found' : 'lost') : initialType
  );
  const [categoryFilter, setCategoryFilter] = useState<CategoryId | 'all'>(initialCategory);
  const [areaFilter, setAreaFilter] = useState<string>('all');
  const [dateWindow, setDateWindow] = useState<'2' | '7' | 'all'>('all');
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(justSubmitted));

  // Mismatch reporting state
  const [dismissedIds, setDismissedIds] = useState<Record<string, string>>({});
  const [mismatchModalId, setMismatchModalId] = useState<string | null>(null);
  const [mismatchReason, setMismatchReason] = useState('Different size or shape');

  // Edit source report inline drawer
  const [editingSource, setEditingSource] = useState(false);
  const [editColor, setEditColor] = useState(sourceReport?.color ?? '');
  const [editDesc, setEditDesc] = useState(sourceReport?.description ?? '');

  // Notification toggle for no-match state
  const [alertsEnabled, setAlertsEnabled] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (sourceReport) {
      setEditColor(sourceReport.color);
      setEditDesc(sourceReport.description);
    }
  }, [sourceReport]);

  useEffect(() => {
    if (!justSubmitted) return;
    setIsLoading(true);
    const t = window.setTimeout(() => setIsLoading(false), 750);
    return () => window.clearTimeout(t);
  }, [justSubmitted, sourceReportId]);

  const triggerBriefScan = () => {
    setIsLoading(true);
    window.setTimeout(() => setIsLoading(false), 450);
  };

  const handleSaveSourceEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceReport) return;
    onUpdateReport({
      ...sourceReport,
      color: editColor.trim() || sourceReport.color,
      description: editDesc.trim() || sourceReport.description,
    });
    setEditingSource(false);
    triggerBriefScan();
  };

  const handleAddSourcePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sourceReport) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateReport({ ...sourceReport, photoUrl: reader.result });
        triggerBriefScan();
      }
    };
    reader.readAsDataURL(file);
  };

  const rankedResults: MatchResult[] = useMemo(() => {
    const candidates = reports.filter((r) => {
      if (sourceReport && r.id === sourceReport.id) return false;
      if (dismissedIds[r.id]) return false;
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (areaFilter !== 'all' && r.areaZone !== areaFilter) return false;
      if (dateWindow !== 'all') {
        const diffDays = Math.abs(
          (new Date('2026-12-10').getTime() - new Date(r.isoDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays > Number(dateWindow)) return false;
      }
      return true;
    });

    const scored = candidates.map((cand) => {
      if (sourceReport && !query.trim()) {
        return compareReports(sourceReport, cand);
      }
      return scoreQueryMatch(
        query,
        cand,
        areaFilter,
        dateWindow === 'all' ? undefined : Number(dateWindow)
      );
    });

    // If user typed a specific query and there are zero meaningful keyword matches, filter out ultra-low noise
    const filteredScored = query.trim()
      ? scored.filter((res) => res.score > 20)
      : scored;

    return filteredScored.sort((a, b) => b.score - a.score);
  }, [reports, sourceReport, dismissedIds, typeFilter, categoryFilter, areaFilter, dateWindow, query]);

  const handleConfirmMismatch = (id: string) => {
    setDismissedIds((prev) => ({ ...prev, [id]: mismatchReason }));
    setMismatchModalId(null);
  };

  return (
    <div className="search-view">
      <div className="container">
        {justSubmitted && sourceReport && (
          <div className="success-banner" role="status">
            <CheckCircle2 size={18} />
            <div>
              <strong>Report {sourceReport.code} saved safely.</strong>{' '}
              <span>
                We kept your private details hidden and compared public clues against recent{' '}
                {sourceReport.type === 'lost' ? 'found' : 'lost'} reports below.
              </span>
            </div>
          </div>
        )}

        {/* Active report context bar */}
        {sourceReport && (
          <section className="source-context-card" aria-label="Active report being matched">
            <div className="source-context-main">
              <div className="source-thumb">
                <ItemArtwork
                  itemId={sourceReport.id}
                  category={sourceReport.category}
                  photoUrl={sourceReport.photoUrl}
                  alt={sourceReport.photoAlt}
                />
              </div>
              <div className="source-info">
                <div className="card-meta-row">
                  <span className={`type-tag type-${sourceReport.type}`}>
                    Your {sourceReport.type} report · {sourceReport.code}
                  </span>
                  <span className="cat-label">{CATEGORY_LABELS[sourceReport.category]}</span>
                </div>
                <h1 className="source-title">Matching for: {sourceReport.title}</h1>
                <p className="source-sub">
                  {sourceReport.color} · {sourceReport.areaZone} · {sourceReport.dateLabel}
                </p>
              </div>
              <div className="source-actions">
                <label className="btn btn-outline btn-sm upload-inline-btn">
                  <Upload size={14} />
                  <span>{sourceReport.photoUrl ? 'Change photo' : 'Add photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAddSourcePhoto}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setEditingSource((v) => !v)}
                >
                  <Edit3 size={14} />
                  <span>{editingSource ? 'Cancel edit' : 'Edit details'}</span>
                </button>
              </div>
            </div>

            {editingSource && (
              <form className="inline-edit-panel" onSubmit={handleSaveSourceEdits}>
                <div className="field-row-2">
                  <div className="field-group">
                    <label htmlFor="edit-color" className="field-label">
                      Color
                    </label>
                    <input
                      id="edit-color"
                      type="text"
                      className="text-input"
                      value={editColor}
                      onChange={(e) => setEditColor(e.target.value)}
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="edit-desc" className="field-label">
                      Public description
                    </label>
                    <input
                      id="edit-desc"
                      type="text"
                      className="text-input"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                    />
                  </div>
                </div>
                <div className="inline-edit-actions">
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save &amp; re-rank matches
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {!sourceReport && (
          <div className="search-page-head">
            <h1 className="page-title">Browse &amp; search reports</h1>
            <p className="page-subtitle">
              Ranked by visible clues, description, date, and approximate area. Matches are never
              treated as proof of ownership.
            </p>
          </div>
        )}

        {/* Search & Filter Toolbar */}
        <section className="filter-bar" aria-label="Refine search">
          <div className="filter-search-row">
            <div className="search-input-wrap">
              <Search size={17} className="search-icon" aria-hidden="true" />
              <label htmlFor="search-page-input" className="sr-only">
                Refine search keywords
              </label>
              <input
                id="search-page-input"
                type="text"
                className="search-field"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Refine by color, brand, feature, or area..."
              />
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={triggerBriefScan}>
              <SlidersHorizontal size={15} />
              <span>Refresh ranking</span>
            </button>
          </div>

          <div className="filter-controls-row">
            <div className="segmented-control" role="group" aria-label="Report type">
              {(['all', 'found', 'lost'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`seg-btn ${typeFilter === t ? 'is-active' : ''}`}
                  onClick={() => setTypeFilter(t)}
                >
                  {t === 'all' ? 'All reports' : t === 'found' ? 'Found items' : 'Lost items'}
                </button>
              ))}
            </div>

            <div className="select-filters">
              <label htmlFor="filter-cat" className="sr-only">
                Category
              </label>
              <select
                id="filter-cat"
                className="select-compact"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as CategoryId | 'all')}
              >
                <option value="all">All categories</option>
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>

              <label htmlFor="filter-area" className="sr-only">
                Approximate area
              </label>
              <select
                id="filter-area"
                className="select-compact"
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value)}
              >
                <option value="all">All areas</option>
                {AREA_OPTIONS.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>

              <label htmlFor="filter-date" className="sr-only">
                Date range
              </label>
              <select
                id="filter-date"
                className="select-compact"
                value={dateWindow}
                onChange={(e) => setDateWindow(e.target.value as '2' | '7' | 'all')}
              >
                <option value="all">Any date</option>
                <option value="2">Last 48 hours</option>
                <option value="7">Last 7 days</option>
              </select>
            </div>
          </div>
        </section>

        {/* Dismissed mismatch undo strip */}
        {Object.keys(dismissedIds).length > 0 && (
          <div className="dismissed-bar" role="status">
            <span>
              {Object.keys(dismissedIds).length} item(s) marked as mismatch and hidden from your
              suggestions.
            </span>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => setDismissedIds({})}
            >
              Restore hidden items
            </button>
          </div>
        )}

        {/* Loading state */}
        {isLoading ? (
          <div className="loading-state" role="status" aria-live="polite">
            <div className="loading-pulse">
              <Sparkles size={20} />
              <span>Comparing visual features, timing, and approximate location...</span>
            </div>
            <div className="skeleton-list">
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton-card" />
              ))}
            </div>
          </div>
        ) : rankedResults.length === 0 ? (
          /* Helpful Empty / No-match state */
          <section className="empty-state-card" aria-label="No likely matches">
            <div className="empty-icon-wrap">
              <Search size={24} />
            </div>
            <h2>No likely matches found yet</h2>
            <p>
              That’s okay—many items are reported a day or two later, or in an adjacent transit
              area. Try broadening your search or turning on match alerts.
            </p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setDateWindow('all');
                  setAreaFilter('all');
                  setCategoryFilter('all');
                  setQuery('');
                }}
              >
                <Calendar size={15} />
                <span>Broaden date range &amp; area</span>
              </button>
              <button
                type="button"
                className={`btn ${alertsEnabled ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setAlertsEnabled((v) => !v)}
              >
                <Bell size={15} />
                <span>
                  {alertsEnabled
                    ? 'Match notifications enabled'
                    : 'Enable match notifications'}
                </span>
              </button>
            </div>
            {alertsEnabled && (
              <p className="alert-confirmed-note" role="status">
                <CheckCircle2 size={14} /> We’ll alert you privately if a new report matches your
                criteria.
              </p>
            )}
          </section>
        ) : (
          /* Ranked Match Cards */
          <section className="results-list" aria-label="Ranked reports">
            {rankedResults.map(({ item, confidence, summary, signals, cautionNote }) => (
              <article key={item.id} className="match-row-card">
                <div className="match-row-media">
                  <ItemArtwork
                    itemId={item.id}
                    category={item.category}
                    photoUrl={item.photoUrl}
                    alt={item.photoAlt}
                  />
                </div>

                <div className="match-row-body">
                  <div className="match-row-top">
                    <div className="card-meta-row">
                      <span className={`type-tag type-${item.type}`}>
                        {item.type === 'found' ? 'Found' : 'Lost'} · {item.code}
                      </span>
                      <span className="cat-label">{CATEGORY_LABELS[item.category]}</span>
                    </div>
                    <ConfidenceBadge confidence={confidence} />
                  </div>

                  <h2 className="match-row-title">{item.title}</h2>

                  <div className="match-facts-line">
                    <span>
                      <MapPin size={14} />
                      {item.approxArea}
                    </span>
                    <span>
                      <Calendar size={14} />
                      {item.dateLabel}
                    </span>
                    <span>
                      <Lock size={14} />
                      {item.withheldSummary}
                    </span>
                  </div>

                  <div className="ai-explain-panel">
                    <div className="ai-explain-label">
                      <Sparkles size={13} />
                      <span>Why this may match</span>
                    </div>
                    <p className="ai-explain-text">{summary}</p>
                    <div className="signal-pills">
                      {signals.map((sig) => (
                        <span key={`${sig.label}-${sig.detail}`} className={`signal-pill sig-${sig.strength}`}>
                          <strong>{sig.label}:</strong> {sig.detail}
                        </span>
                      ))}
                    </div>
                    <p className="caution-line">{cautionNote}</p>
                  </div>

                  <div className="match-row-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        onNavigate({
                          name: 'item-detail',
                          itemId: item.id,
                          sourceReportId: sourceReport?.id,
                        })
                      }
                    >
                      View details &amp; verify
                    </button>

                    {mismatchModalId === item.id ? (
                      <div className="mismatch-inline" role="region" aria-label="Report mismatch">
                        <select
                          aria-label="Reason for mismatch"
                          className="select-compact"
                          value={mismatchReason}
                          onChange={(e) => setMismatchReason(e.target.value)}
                        >
                          <option value="Different size or shape">Different size or shape</option>
                          <option value="Wrong color or material">Wrong color or material</option>
                          <option value="Wrong date or area">Wrong date or area</option>
                        </select>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleConfirmMismatch(item.id)}
                        >
                          Confirm mismatch
                        </button>
                        <button
                          type="button"
                          className="text-link-btn"
                          onClick={() => setMismatchModalId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setMismatchModalId(item.id)}
                      >
                        <Flag size={14} />
                        <span>Report mismatch</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
};
