import { FileCheck2, History, ClipboardCheck, Sparkles } from 'lucide-react';

export default function Navbar({ activeView, onNavigate, historyCount }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <button className="brand" onClick={() => onNavigate('analyzer')} type="button">
          <div className="brand-icon">
            <FileCheck2 size={20} />
          </div>
          <div>
            <span className="brand-name">ResumeScore</span>
            <span className="brand-tag">Resume Quality &amp; ATS Analyzer</span>
          </div>
        </button>

        <nav className="nav-tabs" aria-label="Primary Navigation">
          <button
            type="button"
            className={`nav-tab ${activeView === 'analyzer' ? 'active' : ''}`}
            onClick={() => onNavigate('analyzer')}
          >
            <Sparkles size={15} />
            Analyzer
          </button>

          <button
            type="button"
            className={`nav-tab ${activeView === 'history' ? 'active' : ''}`}
            onClick={() => onNavigate('history')}
          >
            <History size={15} />
            History
            {historyCount > 0 && <span className="nav-badge">{historyCount}</span>}
          </button>

          <button
            type="button"
            className={`nav-tab ${activeView === 'checklist' ? 'active' : ''}`}
            onClick={() => onNavigate('checklist')}
          >
            <ClipboardCheck size={15} />
            ATS Checklist
          </button>
        </nav>
      </div>
    </header>
  );
}
