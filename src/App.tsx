import React, { useEffect, useState } from 'react';
import { TopNav } from './components/TopNav';
import { INITIAL_CASES, INITIAL_REPORTS } from './data/sampleData';
import type { ClaimCase, ReportItem, ViewRoute } from './types/reclaim';
import { HomeView } from './views/HomeView';
import { ItemDetailView } from './views/ItemDetailView';
import { OwnershipCheckView } from './views/OwnershipCheckView';
import { RecoveryProgressView } from './views/RecoveryProgressView';
import { ReportFormView } from './views/ReportFormView';
import { SearchResultsView } from './views/SearchResultsView';

export const App: React.FC = () => {
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [cases, setCases] = useState<ClaimCase[]>(INITIAL_CASES);
  const [history, setHistory] = useState<ViewRoute[]>([{ name: 'home' }]);

  const currentRoute = history[history.length - 1];

  const navigate = (next: ViewRoute) => {
    setHistory((prev) => [...prev, next]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    // Keep document title clear for accessibility
    const titles: Record<ViewRoute['name'], string> = {
      home: 'Reclaim — AI-Assisted Lost & Found',
      'report-lost': 'Report a Lost Item — Reclaim',
      'report-found': 'Report a Found Item — Reclaim',
      search: 'Search & Possible Matches — Reclaim',
      'item-detail': 'Item Details — Reclaim',
      'ownership-check': 'Private Ownership Check — Reclaim',
      recovery: 'Recovery Progress — Reclaim',
    };
    document.title = titles[currentRoute.name];
  }, [currentRoute.name]);

  const handleReportSubmitted = (newItem: ReportItem) => {
    setReports((prev) => [newItem, ...prev]);
    navigate({
      name: 'search',
      sourceReportId: newItem.id,
      initialType: newItem.type === 'lost' ? 'found' : 'lost',
      justSubmitted: true,
    });
  };

  const handleUpdateReport = (updated: ReportItem) => {
    setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  const handleSubmitClaim = (newCase: ClaimCase) => {
    setCases((prev) => [newCase, ...prev]);
    navigate({ name: 'recovery', caseId: newCase.id });
  };

  const handleUpdateCase = (updated: ClaimCase) => {
    setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  };

  const activeCases = cases.filter((c) => c.stage !== 'cancelled');
  const primaryCaseId = activeCases[0]?.id ?? cases[0]?.id;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <TopNav
        route={currentRoute}
        activeCaseCount={activeCases.length}
        primaryCaseId={primaryCaseId}
        onNavigate={navigate}
      />

      <main id="main-content" className="app-main">
        {currentRoute.name === 'home' && (
          <HomeView reports={reports} cases={cases} onNavigate={navigate} />
        )}

        {currentRoute.name === 'report-lost' && (
          <ReportFormView
            mode="lost"
            onBack={goBack}
            onSubmitReport={handleReportSubmitted}
            onNavigate={navigate}
          />
        )}

        {currentRoute.name === 'report-found' && (
          <ReportFormView
            mode="found"
            onBack={goBack}
            onSubmitReport={handleReportSubmitted}
            onNavigate={navigate}
          />
        )}

        {currentRoute.name === 'search' && (
          <SearchResultsView
            reports={reports}
            initialQuery={currentRoute.initialQuery}
            initialType={currentRoute.initialType}
            initialCategory={currentRoute.initialCategory}
            sourceReportId={currentRoute.sourceReportId}
            justSubmitted={currentRoute.justSubmitted}
            onUpdateReport={handleUpdateReport}
            onNavigate={navigate}
          />
        )}

        {currentRoute.name === 'item-detail' && (() => {
          const item = reports.find((r) => r.id === currentRoute.itemId);
          if (!item) {
            return (
              <div className="container">
                <p>Report not found.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate({ name: 'search', initialType: 'all' })}
                >
                  Browse items
                </button>
              </div>
            );
          }
          return (
            <ItemDetailView
              item={item}
              reports={reports}
              cases={cases}
              sourceReportId={currentRoute.sourceReportId}
              onBack={goBack}
              onNavigate={navigate}
            />
          );
        })()}

        {currentRoute.name === 'ownership-check' && (() => {
          const item = reports.find((r) => r.id === currentRoute.itemId);
          if (!item) {
            return (
              <div className="container">
                <p>Report not found.</p>
              </div>
            );
          }
          return (
            <OwnershipCheckView
              item={item}
              sourceReportId={currentRoute.sourceReportId}
              onBack={goBack}
              onSubmitClaim={handleSubmitClaim}
              onNavigate={navigate}
            />
          );
        })()}

        {currentRoute.name === 'recovery' && (() => {
          const activeCase =
            cases.find((c) => c.id === currentRoute.caseId) ?? cases[0];
          if (!activeCase) {
            return (
              <div className="container">
                <p>No active recovery cases yet.</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => navigate({ name: 'search', initialType: 'all' })}
                >
                  Browse items
                </button>
              </div>
            );
          }
          return (
            <RecoveryProgressView
              activeCase={activeCase}
              allCases={cases}
              reports={reports}
              onUpdateCase={handleUpdateCase}
              onSelectCase={(id) => navigate({ name: 'recovery', caseId: id })}
              onNavigate={navigate}
            />
          );
        })()}
      </main>

      {/* Mobile persistent quick action bar */}
      <nav className="mobile-bottom-bar" aria-label="Quick actions">
        <button
          type="button"
          className={`mob-bar-btn ${currentRoute.name === 'report-lost' ? 'is-active' : ''}`}
          onClick={() => navigate({ name: 'report-lost' })}
        >
          Report lost
        </button>
        <button
          type="button"
          className={`mob-bar-btn ${currentRoute.name === 'report-found' ? 'is-active' : ''}`}
          onClick={() => navigate({ name: 'report-found' })}
        >
          Report found
        </button>
        <button
          type="button"
          className={`mob-bar-btn ${currentRoute.name === 'search' ? 'is-active' : ''}`}
          onClick={() => navigate({ name: 'search', initialType: 'all' })}
        >
          Browse items
        </button>
      </nav>

      <footer className="app-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <strong>Reclaim</strong>
            <span>AI-assisted lost &amp; found · Interactive prototype with sample reports</span>
          </div>
          <div className="footer-links">
            <button
              type="button"
              className="footer-link"
              onClick={() => navigate({ name: 'report-lost' })}
            >
              Report lost item
            </button>
            <button
              type="button"
              className="footer-link"
              onClick={() => navigate({ name: 'report-found' })}
            >
              Report found item
            </button>
            <button
              type="button"
              className="footer-link"
              onClick={() => navigate({ name: 'search', initialType: 'all' })}
            >
              Browse items
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
