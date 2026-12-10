import React, { useState } from 'react';
import { Compass, Menu, PlusCircle, Search, ShieldCheck, X } from 'lucide-react';
import type { ViewRoute } from '../types/reclaim';

interface TopNavProps {
  route: ViewRoute;
  activeCaseCount: number;
  primaryCaseId?: string;
  onNavigate: (route: ViewRoute) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  route,
  activeCaseCount,
  primaryCaseId,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateAndClose = (next: ViewRoute) => {
    setMobileMenuOpen(false);
    onNavigate(next);
  };

  return (
    <header className="top-nav">
      <div className="container nav-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => navigateAndClose({ name: 'home' })}
          aria-label="Reclaim Home"
        >
          <span className="brand-mark" aria-hidden="true">
            <Compass size={19} strokeWidth={2.1} />
          </span>
          <span className="brand-text">
            <span className="brand-name">Reclaim</span>
            <span className="brand-tag">Lost &amp; Found</span>
          </span>
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <button
            type="button"
            className={`nav-link ${route.name === 'search' ? 'is-active' : ''}`}
            onClick={() => navigateAndClose({ name: 'search', initialType: 'all' })}
          >
            <Search size={16} />
            <span>Browse items</span>
          </button>

          {primaryCaseId && (
            <button
              type="button"
              className={`nav-link ${
                route.name === 'recovery' || route.name === 'ownership-check' ? 'is-active' : ''
              }`}
              onClick={() => navigateAndClose({ name: 'recovery', caseId: primaryCaseId })}
            >
              <ShieldCheck size={16} />
              <span>Recovery progress</span>
              {activeCaseCount > 0 && <span className="nav-pill">{activeCaseCount}</span>}
            </button>
          )}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className={`btn btn-secondary btn-sm ${route.name === 'report-found' ? 'is-selected' : ''}`}
            onClick={() => navigateAndClose({ name: 'report-found' })}
          >
            Report found
          </button>
          <button
            type="button"
            className={`btn btn-primary btn-sm ${route.name === 'report-lost' ? 'is-selected' : ''}`}
            onClick={() => navigateAndClose({ name: 'report-lost' })}
          >
            <PlusCircle size={15} />
            <span>Report lost</span>
          </button>

          <button
            type="button"
            className="mobile-menu-toggle"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-drawer" role="region" aria-label="Mobile menu">
          <div className="container mobile-drawer-inner">
            <button
              type="button"
              className="drawer-link"
              onClick={() => navigateAndClose({ name: 'report-lost' })}
            >
              Report a lost item
            </button>
            <button
              type="button"
              className="drawer-link"
              onClick={() => navigateAndClose({ name: 'report-found' })}
            >
              Report a found item
            </button>
            <button
              type="button"
              className="drawer-link"
              onClick={() => navigateAndClose({ name: 'search', initialType: 'all' })}
            >
              Browse items
            </button>
            {primaryCaseId && (
              <button
                type="button"
                className="drawer-link"
                onClick={() => navigateAndClose({ name: 'recovery', caseId: primaryCaseId })}
              >
                Recovery progress ({activeCaseCount})
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
