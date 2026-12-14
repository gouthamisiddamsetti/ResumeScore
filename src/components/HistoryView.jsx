import { useState } from 'react';
import { Trash2, Eye, GitCompare, Clock, ArrowRight } from 'lucide-react';

export default function HistoryView({ history, onOpenReport, onDeleteScan }) {
  const [compareIds, setCompareIds] = useState([]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const first = history.find(h => h.id === compareIds[0]);
  const second = history.find(h => h.id === compareIds[1]);

  return (
    <div className="section-stack">
      <div className="hero-header" style={{ marginBottom: '8px' }}>
        <div>
          <h1 className="hero-title" style={{ fontSize: '1.6rem' }}>Scan History &amp; Revision Comparison</h1>
          <p className="hero-subtitle">
            Track how your ResumeScore improves across edits. Select any two scans below to compare pillar deltas.
          </p>
        </div>
      </div>

      {first && second && (
        <section className="card" style={{ padding: '20px', borderColor: 'var(--brand-border)', background: 'var(--brand-soft)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, marginBottom: '12px' }}>
            <GitCompare size={18} color="#2563eb" />
            Comparing Revisions
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '16px', alignItems: 'center' }}>
            <div className="card" style={{ padding: '14px' }}>
              <div style={{ fontWeight: 700 }}>{first.fileName}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{first.jobTitle}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '6px' }}>{first.overallScore}/100</div>
            </div>
            <div style={{ textAlign: 'center', fontWeight: 800 }}>
              <ArrowRight size={20} style={{ display: 'block', margin: '0 auto 4px' }} />
              {(() => {
                const delta = second.overallScore - first.overallScore;
                const sign = delta > 0 ? '+' : '';
                return (
                  <span className={`tag ${delta >= 0 ? 'tag-emerald' : 'tag-rose'}`}>
                    {sign}{delta} pts
                  </span>
                );
              })()}
            </div>
            <div className="card" style={{ padding: '14px' }}>
              <div style={{ fontWeight: 700 }}>{second.fileName}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{second.jobTitle}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, marginTop: '6px' }}>{second.overallScore}/100</div>
            </div>
          </div>
        </section>
      )}

      {history.length === 0 ? (
        <div className="card" style={{ padding: '42px 24px', textAlign: 'center' }}>
          <Clock size={34} color="#64748b" style={{ marginBottom: '10px' }} />
          <h2 style={{ margin: '0 0 6px', fontSize: '1.15rem' }}>No saved resume scans yet</h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Run an analysis in the Analyzer tab to automatically save it here for revision tracking.
          </p>
        </div>
      ) : (
        <div className="section-stack">
          {history.map((item) => {
            const isSelected = compareIds.includes(item.id);
            return (
              <div
                key={item.id}
                className="card"
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '16px',
                  flexWrap: 'wrap',
                  borderColor: isSelected ? 'var(--brand)' : 'var(--border)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: '240px' }}>
                  <div style={{ fontSize: '1.55rem', fontWeight: 800, minWidth: '58px', textAlign: 'center', color: item.overallScore >= 80 ? 'var(--emerald)' : item.overallScore >= 60 ? 'var(--brand)' : 'var(--amber)' }}>
                    {item.overallScore}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{item.fileName}</div>
                    <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      {item.jobTitle} • {new Date(item.createdAt).toLocaleString()}
                    </div>
                    <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                      <span className={`tier-badge tier-${item.tier?.tone || 'good'}`} style={{ fontSize: '0.72rem', padding: '2px 8px' }}>
                        {item.tier?.label}
                      </span>
                      <span className="tag tag-slate">{item.missingCriticalCount} missing required</span>
                      <span className="tag tag-slate">{item.formattingIssuesCount} formatting notes</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                    onClick={() => toggleCompare(item.id)}
                  >
                    <GitCompare size={14} />
                    {isSelected ? 'Selected' : 'Compare'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onOpenReport(item.id)}
                  >
                    <Eye size={14} />
                    View Report
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => onDeleteScan(item.id)}
                    aria-label="Delete scan"
                  >
                    <Trash2 size={15} color="#e11d48" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
