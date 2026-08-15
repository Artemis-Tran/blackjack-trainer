import { useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

import { useTrainer } from '../app/AppContext';
import { RulesDialog } from './RulesDialog';
import { rulesSummary } from '../ui/format';

export function AppLayout() {
  const {
    data,
    persistenceWarning,
    lastPracticePath,
    setLastPracticePath,
    applyRules,
    setReducedMotion,
  } = useTrainer();
  const location = useLocation();
  const [rulesOpen, setRulesOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');
  const rulesButton = useRef<HTMLButtonElement>(null);
  const buildId = import.meta.env.VITE_COMMIT_SHA?.slice(0, 7) ?? 'local';

  useEffect(() => {
    if (location.pathname.startsWith('/practice/')) {
      setLastPracticePath(location.pathname);
    }
  }, [location.pathname, setLastPracticePath]);

  const closeRules = useCallback(() => setRulesOpen(false), []);

  return (
    <div className={data.settings.reducedMotion ? 'app reduce-motion' : 'app'}>
      <a className="skip-link" href="#main-content">
        Skip to practice
      </a>
      <header className="site-header">
        <NavLink className="wordmark" to="/practice/scenario">
          Blackjack Strategy / Practice Sheet
        </NavLink>
        <nav className="global-nav" aria-label="Primary navigation">
          <NavLink
            to={lastPracticePath}
            className={
              location.pathname.startsWith('/practice/') ? 'active' : ''
            }
            aria-current={
              location.pathname.startsWith('/practice/') ? 'page' : undefined
            }
          >
            Practice
          </NavLink>
          <NavLink to="/reference">Reference Chart</NavLink>
          <NavLink to="/progress">Training Progress</NavLink>
        </nav>
        <div className="header-tools">
          <span className="rule-summary">
            {rulesSummary(data.settings.rules)}
          </span>
          <button
            ref={rulesButton}
            className="text-button"
            type="button"
            onClick={() => setRulesOpen(true)}
          >
            Change Table Rules
          </button>
          <label className="motion-toggle">
            <input
              type="checkbox"
              checked={data.settings.reducedMotion}
              onChange={(event) => setReducedMotion(event.target.checked)}
            />
            Reduce motion
          </label>
        </div>
      </header>
      {location.pathname.startsWith('/practice/') && (
        <nav className="practice-tabs" aria-label="Practice mode">
          <NavLink to="/practice/scenario">Scenario Practice</NavLink>
          <NavLink to="/practice/chart">Chart Practice</NavLink>
        </nav>
      )}
      {persistenceWarning && (
        <div className="storage-warning" role="alert">
          {persistenceWarning}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <main id="main-content" className="workspace">
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>Basic Strategy training only · No wagering</span>
        <span>Build {buildId}</span>
      </footer>
      {rulesOpen && (
        <RulesDialog
          current={data.settings.rules}
          open
          invoker={rulesButton}
          onClose={closeRules}
          onApply={(rules) => {
            applyRules(rules);
            setAnnouncement(`Table Rules applied: ${rulesSummary(rules)}`);
          }}
        />
      )}
    </div>
  );
}
