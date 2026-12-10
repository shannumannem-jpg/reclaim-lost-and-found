import React, { useState } from 'react';
import {
  ArrowRight,
  Clock,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ConfidenceBadge } from '../components/ConfidenceBadge';
import { ItemArtwork } from '../components/ItemArtwork';
import { CATEGORY_LABELS } from '../data/sampleData';
import type { ClaimCase, ReportItem, ViewRoute } from '../types/reclaim';

interface HomeViewProps {
  reports: ReportItem[];
  cases: ClaimCase[];
  onNavigate: (route: ViewRoute) => void;
}

const QUICK_SEARCHES = ['Navy backpack', 'Silver water bottle', 'Keys', 'Central Station'];

export const HomeView: React.FC<HomeViewProps> = ({ reports, cases, onNavigate }) => {
  const [searchInput, setSearchInput] = useState('');

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate({ name: 'search', initialQuery: searchInput.trim(), initialType: 'all' });
  };

  const recentFound = reports.filter((r) => r.type === 'found').slice(0, 4);
  const featuredFound = reports.find((r) => r.id === 'found-navy-backpack');
  const featuredLost = reports.find((r) => r.id === 'lost-navy-backpack');
  const activeCase = cases.find((c) => c.stage !== 'cancelled');

  return (
    <div className="home-view">
      {/* Hero section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow-pill">
              <ShieldCheck size={15} />
              <span>Private verification · Safe public handoffs</span>
            </div>
            <h1 className="hero-title">Get lost belongings back, calmly and safely.</h1>
            <p className="hero-subtitle">
              Reclaim compares lost and found reports using visible clues, timing, and approximate
              location—then verifies ownership privately before anyone shares contact details.
            </p>

            {/* Immediate search */}
            <form className="hero-search" onSubmit={handleSearchSubmit} role="search">
              <label htmlFor="home-search-input" className="sr-only">
                Search lost or found items
              </label>
              <div className="search-input-wrap">
                <Search size={18} className="search-icon" aria-hidden="true" />
                <input
                  id="home-search-input"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search by item, color, or area (e.g. navy backpack, Central Station)..."
                  className="search-field"
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search reports
              </button>
            </form>

            <div className="quick-chips" aria-label="Example searches">
              <span className="quick-label">Try:</span>
              {QUICK_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="chip-btn"
                  onClick={() =>
                    onNavigate({ name: 'search', initialQuery: term, initialType: 'all' })
                  }
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {/* Connected live example card */}
          {featuredFound && featuredLost && (
            <aside className="hero-match-preview" aria-label="Example AI match preview">
              <div className="preview-header">
                <span className="preview-label">
                  <Sparkles size={14} />
                  How Reclaim connects reports
                </span>
                <ConfidenceBadge confidence="strong" />
              </div>

              <div className="preview-pair">
                <div className="preview-thumb">
                  <ItemArtwork
                    itemId={featuredFound.id}
                    category={featuredFound.category}
                    photoUrl={featuredFound.photoUrl}
                    alt={featuredFound.photoAlt}
                  />
                </div>
                <div className="preview-meta">
                  <span className="type-tag type-found">Found · {featuredFound.code}</span>
                  <h2 className="preview-title">{featuredFound.title}</h2>
                  <p className="preview-location">
                    <MapPin size={14} />
                    <span>{featuredFound.approxArea}</span>
                  </p>
                  <p className="preview-location">
                    <Clock size={14} />
                    <span>{featuredFound.dateLabel}</span>
                  </p>
                </div>
              </div>

              <div className="ai-reason-box">
                <div className="ai-reason-heading">Why AI suggested this match</div>
                <p className="ai-reason-text">
                  “Similar navy canvas backpack with tan leather zipper pulls, reported near Central
                  Station the same evening.”
                </p>
              </div>

              <div className="preview-privacy-note">
                <Lock size={14} aria-hidden="true" />
                <span>{featuredFound.withheldSummary}</span>
              </div>

              <div className="preview-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  onClick={() =>
                    onNavigate({
                      name: 'item-detail',
                      itemId: featuredFound.id,
                      sourceReportId: featuredLost.id,
                    })
                  }
                >
                  <span>Inspect match &amp; ownership check</span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </aside>
          )}
        </div>
      </section>

      {/* Three clear user goals */}
      <section className="goals-section">
        <div className="container">
          <div className="goals-grid">
            <article className="goal-card goal-lost">
              <div className="goal-kicker">I lost something</div>
              <h2 className="goal-heading">Submit a lost report and check matches</h2>
              <p className="goal-body">
                Describe what went missing, add a photo if you have one, and keep a private detail
                ready to confirm it’s yours.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate({ name: 'report-lost' })}
              >
                <span>Report a lost item</span>
                <ArrowRight size={16} />
              </button>
            </article>

            <article className="goal-card goal-found">
              <div className="goal-kicker">I found something</div>
              <h2 className="goal-heading">List an item safely and find its owner</h2>
              <p className="goal-body">
                Share only approximate location and visible clues. Keep at least one identifying
                detail hidden for the ownership check.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onNavigate({ name: 'report-found' })}
              >
                <span>Report a found item</span>
                <ArrowRight size={16} />
              </button>
            </article>

            <article className="goal-card goal-browse">
              <div className="goal-kicker">I’m looking for an item</div>
              <h2 className="goal-heading">Browse and filter recent community reports</h2>
              <p className="goal-body">
                Search by category, color, area, or timeframe—with clear match explanations and no
                exposed personal addresses.
              </p>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => onNavigate({ name: 'search', initialType: 'all' })}
              >
                <span>Browse items</span>
                <ArrowRight size={16} />
              </button>
            </article>
          </div>
        </div>
      </section>

      {/* Active case shortcut if one exists */}
      {activeCase && (
        <section className="active-case-banner-section">
          <div className="container">
            <div className="active-case-banner">
              <div>
                <div className="banner-kicker">Ongoing recovery example</div>
                <h2 className="banner-title">
                  Silver insulated water bottle (F-1038) — Handoff planned for Dec 11
                </h2>
                <p className="banner-sub">
                  See how a verified ownership check moves into safe in-app messaging and a public
                  handoff plan.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate({ name: 'recovery', caseId: activeCase.id })}
              >
                <span>View recovery progress</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Recent reports preview */}
      <section className="recent-section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">Recently reported found items</h2>
              <p className="section-subtitle">
                Approximate areas only. Unique clues stay hidden until an owner verifies them.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => onNavigate({ name: 'search', initialType: 'all' })}
            >
              View all reports
            </button>
          </div>

          <div className="recent-grid">
            {recentFound.map((item) => (
              <article key={item.id} className="item-card">
                <button
                  type="button"
                  className="item-card-click"
                  onClick={() => onNavigate({ name: 'item-detail', itemId: item.id })}
                >
                  <div className="item-card-media">
                    <ItemArtwork
                      itemId={item.id}
                      category={item.category}
                      photoUrl={item.photoUrl}
                      alt={item.photoAlt}
                    />
                    <span className="card-code-pill">{item.code}</span>
                  </div>
                  <div className="item-card-body">
                    <div className="card-meta-row">
                      <span className="type-tag type-found">Found</span>
                      <span className="cat-label">{CATEGORY_LABELS[item.category]}</span>
                    </div>
                    <h3 className="card-title">{item.title}</h3>
                    <div className="card-facts">
                      <span>
                        <MapPin size={13} />
                        {item.areaZone}
                      </span>
                      <span>
                        <Clock size={13} />
                        {item.dateLabel}
                      </span>
                    </div>
                    <div className="card-privacy-line">
                      <Lock size={13} />
                      <span>{item.withheldSummary}</span>
                    </div>
                  </div>
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Calm 4-step explanation */}
      <section className="how-section">
        <div className="container">
          <div className="section-head-centered">
            <h2 className="section-title">How private recovery works</h2>
            <p className="section-subtitle">
              Every step is designed to protect both people’s privacy while confirming real
              ownership.
            </p>
          </div>

          <div className="how-grid">
            <div className="how-card">
              <span className="how-num">1</span>
              <h3>Possible match</h3>
              <p>
                AI compares color, shape, written description, date, and approximate area—and
                explains why two reports may align.
              </p>
            </div>
            <div className="how-card">
              <span className="how-num">2</span>
              <h3>Ownership check</h3>
              <p>
                The claimant privately answers questions about details kept off public pages, such
                as a hidden sticker, tag, or contents.
              </p>
            </div>
            <div className="how-card">
              <span className="how-num">3</span>
              <h3>Handoff planned</h3>
              <p>
                Once the finder confirms the clues match, both people agree on a well-lit public
                meeting spot without sharing personal phone numbers.
              </p>
            </div>
            <div className="how-card">
              <span className="how-num">4</span>
              <h3>Returned</h3>
              <p>
                Confirm the item is safely back with its owner and close the report cleanly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
