import { useState } from 'react';
import {
  ArrowLeft,
  Download,
  Printer,
  Copy,
  Check,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle2,
  Target,
  LayoutList,
  Sparkles,
  FileCode2,
  Search,
  Wand2,
  Loader2
} from 'lucide-react';
import ScoreGauge from './ScoreGauge';
import { exportReportAsJson, exportReportAsMarkdown } from '../utils/exportReport';

function barColor(val) {
  if (val >= 80) return '#059669';
  if (val >= 60) return '#2563eb';
  if (val >= 45) return '#d97706';
  return '#e11d48';
}

export default function ResultsDashboard({ report, onBackToEdit, onNotify }) {
  const [activeTab, setActiveTab] = useState('suggestions');
  const [skillQuery, setSkillQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  // Interactive custom bullet rewriter state
  const [customBullet, setCustomBullet] = useState('');
  const [customRewrites, setCustomRewrites] = useState([]);
  const [isRewriting, setIsRewriting] = useState(false);

  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify?.('Copied to clipboard');
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      onNotify?.('Copy failed — please copy manually');
    }
  };

  const handleRewriteCustom = async (e) => {
    e.preventDefault();
    if (!customBullet.trim()) return;
    setIsRewriting(true);
    try {
      const missingNames = (report.jdMatch?.missingSkills || []).slice(0, 3).map(s => s.name);
      const res = await fetch('/api/rewrite-bullet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bullet: customBullet,
          role: report.jobTitle,
          missingKeywords: missingNames
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to rewrite bullet');
      setCustomRewrites(data.rewrites || []);
    } catch (err) {
      onNotify?.(err.message);
    } finally {
      setIsRewriting(false);
    }
  };

  const {
    overallScore,
    tier,
    fileMeta,
    jobTitle,
    subScores,
    formatting,
    jdMatch,
    impact,
    suggestions,
    extractedText
  } = report;

  const query = skillQuery.trim().toLowerCase();
  const filterSkills = (list) =>
    !query ? list : list.filter(s => s.name.toLowerCase().includes(query) || (s.category || '').toLowerCase().includes(query));

  const missingCritical = filterSkills((jdMatch.missingSkills || []).filter(s => s.priority === 'critical'));
  const missingRecommended = filterSkills((jdMatch.missingSkills || []).filter(s => s.priority === 'recommended'));
  const matchedSkills = filterSkills(jdMatch.matchedSkills || []);
  const bonusSkills = filterSkills(jdMatch.bonusSkills || []);

  const totalFormattingIssues = formatting.issues?.length || 0;
  const totalMissingSkills = jdMatch.missingSkills?.length || 0;

  return (
    <div>
      {/* Top Executive Score Card */}
      <section className="card results-header-card">
        <ScoreGauge score={overallScore} tone={tier?.tone} />

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span className={`tier-badge tier-${tier?.tone || 'good'}`}>
              {tier?.label || 'Analyzed'}
            </span>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {fileMeta?.fileName} • {jobTitle}
            </span>
          </div>

          <h1 style={{ margin: '4px 0 6px', fontSize: '1.45rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            {overallScore >= 85
              ? 'Your resume is strongly aligned for this role.'
              : overallScore >= 70
              ? 'Solid baseline — a few targeted edits will raise your callback odds.'
              : 'High-impact gaps detected — review the action plan below.'}
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {tier?.summary}
          </p>

          <div className="pillars-grid">
            {[
              { label: 'Keyword Match', value: subScores.keywordMatch },
              { label: 'Skills Coverage', value: subScores.skillsCoverage },
              { label: 'Formatting & ATS', value: subScores.formatting },
              { label: 'Impact & Bullets', value: subScores.impact }
            ].map((pillar) => (
              <div key={pillar.label} className="pillar-box">
                <div className="pillar-top">
                  <span>{pillar.label}</span>
                  <span className="pillar-val">{pillar.value}%</span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pillar.value}%`, background: barColor(pillar.value) }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="results-actions no-print">
          <button type="button" className="btn btn-primary btn-sm" onClick={onBackToEdit}>
            <ArrowLeft size={15} />
            Edit / New Scan
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => exportReportAsMarkdown(report)}>
            <Download size={15} />
            Export .MD
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => exportReportAsJson(report)}>
            <Download size={15} />
            Export .JSON
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => window.print()}>
            <Printer size={15} />
            Print / PDF
          </button>
        </div>
      </section>

      {/* Tab Navigation */}
      <div className="subtabs no-print" role="tablist">
        <button
          type="button"
          className={`subtab ${activeTab === 'suggestions' ? 'active' : ''}`}
          onClick={() => setActiveTab('suggestions')}
        >
          <Sparkles size={15} />
          Improvement Plan
          <span className="subtab-count">{suggestions.actionPlan?.length || 0}</span>
        </button>

        <button
          type="button"
          className={`subtab ${activeTab === 'keywords' ? 'active' : ''}`}
          onClick={() => setActiveTab('keywords')}
        >
          <Target size={15} />
          Skills &amp; JD Match
          <span className="subtab-count">{totalMissingSkills} missing</span>
        </button>

        <button
          type="button"
          className={`subtab ${activeTab === 'formatting' ? 'active' : ''}`}
          onClick={() => setActiveTab('formatting')}
        >
          <LayoutList size={15} />
          Formatting &amp; ATS
          <span className="subtab-count">{totalFormattingIssues} issues</span>
        </button>

        <button
          type="button"
          className={`subtab ${activeTab === 'bullets' ? 'active' : ''}`}
          onClick={() => setActiveTab('bullets')}
        >
          <Wand2 size={15} />
          Impact &amp; Bullet Rewriter
          <span className="subtab-count">{impact.metricsRatio}% quantified</span>
        </button>

        <button
          type="button"
          className={`subtab ${activeTab === 'raw' ? 'active' : ''}`}
          onClick={() => setActiveTab('raw')}
        >
          <FileCode2 size={15} />
          Parsed ATS Text
        </button>
      </div>

      {/* Tab 1: Improvement Suggestions */}
      {activeTab === 'suggestions' && (
        <div className="section-stack">
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
                  Recommended Professional Summary
                </h2>
                <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  Tailored to {jobTitle} incorporating your strengths and key target terms.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleCopy(suggestions.tailoredSummary, 'summary')}
              >
                {copiedId === 'summary' ? <Check size={14} color="#059669" /> : <Copy size={14} />}
                {copiedId === 'summary' ? 'Copied' : 'Copy Summary'}
              </button>
            </div>
            <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '10px', padding: '14px 16px', fontSize: '0.93rem', lineHeight: 1.6 }}>
              {suggestions.tailoredSummary}
            </div>
          </div>

          {suggestions.actionPlan.length === 0 ? (
            <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
              <CheckCircle2 size={32} color="#059669" style={{ marginBottom: '8px' }} />
              <h3 style={{ margin: '0 0 4px' }}>Looking sharp!</h3>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                No high-priority blockers were flagged. Inspect individual tabs for fine-tuning.
              </p>
            </div>
          ) : (
            suggestions.actionPlan.map((item) => (
              <article key={item.id} className={`card suggestion-card priority-${item.priority}`}>
                <div className="suggestion-top">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className={`tag ${item.priority === 'high' ? 'tag-rose' : 'tag-amber'}`}>
                      {item.priority === 'high' ? 'High Priority' : 'Recommended'}
                    </span>
                    <span className="tag tag-slate">{item.category}</span>
                  </div>
                  <span className="tag tag-emerald">+{item.impactPoints} pts potential</span>
                </div>
                <h3 style={{ margin: '4px 0 6px', fontSize: '1.02rem' }}>{item.title}</h3>
                <p style={{ margin: '0 0 10px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  {item.description}
                </p>
                <ul style={{ margin: 0, paddingLeft: '20px', color: 'var(--text-primary)', fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {item.actionSteps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </article>
            ))
          )}
        </div>
      )}

      {/* Tab 2: Skills & JD Keyword Match */}
      {activeTab === 'keywords' && (
        <div className="section-stack">
          <div className="vitals-grid">
            <div className="vital-box">
              <div className="vital-label">Matched Skills</div>
              <div className="vital-value" style={{ color: 'var(--emerald)' }}>
                {jdMatch.summary.matchedCount}
                {jdMatch.hasJobDescription ? ` / ${jdMatch.summary.totalJdSkills}` : ''}
              </div>
            </div>
            <div className="vital-box">
              <div className="vital-label">Missing Required</div>
              <div className="vital-value" style={{ color: jdMatch.summary.missingCriticalCount > 0 ? 'var(--rose)' : 'var(--emerald)' }}>
                {jdMatch.summary.missingCriticalCount}
              </div>
            </div>
            <div className="vital-box">
              <div className="vital-label">Missing Preferred</div>
              <div className="vital-value" style={{ color: 'var(--amber)' }}>
                {jdMatch.summary.missingRecommendedCount}
              </div>
            </div>
            <div className="vital-box">
              <div className="vital-label">JD Skill Coverage</div>
              <div className="vital-value">
                {jdMatch.summary.coveragePercent !== null ? `${jdMatch.summary.coveragePercent}%` : 'N/A'}
              </div>
            </div>
          </div>

          <div className="card" style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Search size={17} color="#64748b" />
            <input
              type="text"
              className="input-field"
              style={{ border: 'none', background: 'transparent', padding: '4px 0', boxShadow: 'none' }}
              placeholder="Filter skills or categories (e.g., React, Cloud, Python)..."
              value={skillQuery}
              onChange={(e) => setSkillQuery(e.target.value)}
            />
          </div>

          {!jdMatch.hasJobDescription && (
            <div className="card" style={{ padding: '16px 20px', background: 'var(--brand-soft)', borderColor: 'var(--brand-border)' }}>
              <strong>Tip:</strong> Paste a target job description in the analyzer to unlock side-by-side missing required vs. preferred skill gaps.
            </div>
          )}

          {jdMatch.hasJobDescription && (
            <div className="two-col">
              <section className="card" style={{ padding: '20px' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '0.98rem', color: 'var(--rose)' }}>
                  Missing Required Skills ({missingCritical.length})
                </h3>
                {missingCritical.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    Zero critical required skills missing!
                  </p>
                ) : (
                  <div className="skill-chip-grid">
                    {missingCritical.map((s) => (
                      <span key={s.name} className="skill-chip missing-critical">
                        {s.name}
                        <span className="skill-chip-meta">{s.jdCount}x in JD</span>
                      </span>
                    ))}
                  </div>
                )}
              </section>

              <section className="card" style={{ padding: '20px' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: '0.98rem', color: 'var(--amber)' }}>
                  Missing Preferred Skills ({missingRecommended.length})
                </h3>
                {missingRecommended.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    No preferred skill gaps detected.
                  </p>
                ) : (
                  <div className="skill-chip-grid">
                    {missingRecommended.map((s) => (
                      <span key={s.name} className="skill-chip missing-recommended">
                        {s.name}
                        <span className="skill-chip-meta">{s.jdCount}x in JD</span>
                      </span>
                    ))}
                  </div>
                )}
              </section>
            </div>
          )}

          <div className="two-col">
            <section className="card" style={{ padding: '20px' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '0.98rem', color: 'var(--emerald)' }}>
                {jdMatch.hasJobDescription ? `Matched Skills (${matchedSkills.length})` : `Detected Resume Skills (${matchedSkills.length})`}
              </h3>
              {matchedSkills.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>No matching skills in this filter.</p>
              ) : (
                <div className="skill-chip-grid">
                  {matchedSkills.map((s) => (
                    <span key={s.name} className="skill-chip matched">
                      {s.name}
                      <span className="skill-chip-meta">
                        {s.resumeCount}x{jdMatch.hasJobDescription ? ` / ${s.jdCount}x JD` : ''}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </section>

            <section className="card" style={{ padding: '20px' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '0.98rem' }}>
                Additional Resume Skills ({bonusSkills.length})
              </h3>
              {bonusSkills.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.88rem' }}>None outside matched set.</p>
              ) : (
                <div className="skill-chip-grid">
                  {bonusSkills.map((s) => (
                    <span key={s.name} className="skill-chip">
                      {s.name}
                      <span className="skill-chip-meta">{s.category}</span>
                    </span>
                  ))}
                </div>
              )}
            </section>
          </div>

          {jdMatch.hasJobDescription && (
            <section className="card" style={{ padding: '20px' }}>
              <h3 style={{ margin: '0 0 12px', fontSize: '0.98rem' }}>
                Job Description Domain Phrases
              </h3>
              <div className="two-col">
                <div>
                  <div className="field-label">Present in Your Resume</div>
                  <div className="skill-chip-grid">
                    {jdMatch.domainKeywords.matched.length === 0 ? (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>None matched yet</span>
                    ) : (
                      jdMatch.domainKeywords.matched.map((k) => (
                        <span key={k.term} className="skill-chip matched">
                          {k.term}
                          <span className="skill-chip-meta">{k.resumeCount}x</span>
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <div className="field-label">Missing from Your Resume</div>
                  <div className="skill-chip-grid">
                    {jdMatch.domainKeywords.missing.length === 0 ? (
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Great phrase coverage!</span>
                    ) : (
                      jdMatch.domainKeywords.missing.map((k) => (
                        <span key={k.term} className="skill-chip missing-recommended">
                          {k.term}
                          <span className="skill-chip-meta">{k.jdCount}x JD</span>
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      )}

      {/* Tab 3: Formatting & ATS Issues */}
      {activeTab === 'formatting' && (
        <div className="section-stack">
          <div className="vitals-grid">
            <div className="vital-box">
              <div className="vital-label">Word Count</div>
              <div className="vital-value">{formatting.stats.wordCount}</div>
            </div>
            <div className="vital-box">
              <div className="vital-label">Est. Pages</div>
              <div className="vital-value">{formatting.stats.estimatedPages}</div>
            </div>
            <div className="vital-box">
              <div className="vital-label">Bullets Found</div>
              <div className="vital-value">{formatting.stats.bulletCount}</div>
            </div>
            <div className="vital-box">
              <div className="vital-label">Sections Detected</div>
              <div className="vital-value">{formatting.stats.sectionsFound.length}</div>
            </div>
            <div className="vital-box">
              <div className="vital-label">Date Style</div>
              <div className="vital-value" style={{ fontSize: '0.98rem' }}>
                {formatting.stats.dateStats.formatsUsed.join(', ') || 'None detected'}
              </div>
            </div>
          </div>

          <section className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700 }}>
              Detected Formatting &amp; ATS Issues ({formatting.issues.length})
            </div>
            {formatting.issues.length === 0 ? (
              <div style={{ padding: '24px', color: 'var(--emerald)', fontWeight: 600 }}>
                No formatting issues detected! Your document structure is clean and ATS-parseable.
              </div>
            ) : (
              <div>
                {formatting.issues.map((issue, idx) => (
                  <div
                    key={idx}
                    className={`issue-item issue-${issue.severity}`}
                    style={{ borderBottom: idx < formatting.issues.length - 1 ? '1px solid var(--border)' : 'none' }}
                  >
                    <div className="issue-icon">
                      {issue.severity === 'critical' ? (
                        <AlertCircle size={18} />
                      ) : issue.severity === 'warning' ? (
                        <AlertTriangle size={18} />
                      ) : (
                        <Info size={18} />
                      )}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '4px' }}>
                        <strong>{issue.title}</strong>
                        <span className={`tag ${issue.severity === 'critical' ? 'tag-rose' : issue.severity === 'warning' ? 'tag-amber' : 'tag-blue'}`}>
                          {issue.severity}
                        </span>
                        <span className="tag tag-slate">{issue.category}</span>
                      </div>
                      <p style={{ margin: '0 0 6px', fontSize: '0.89rem', color: 'var(--text-secondary)' }}>
                        {issue.description}
                      </p>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-primary)', background: 'var(--bg-subtle)', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--border)' }}>
                        <strong>How to fix:</strong> {issue.fix}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card" style={{ overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700 }}>
              Passed Checks ({formatting.passedChecks.length})
            </div>
            <div>
              {formatting.passedChecks.map((check, idx) => (
                <div
                  key={idx}
                  className="issue-item issue-passed"
                  style={{ borderBottom: idx < formatting.passedChecks.length - 1 ? '1px solid var(--border)' : 'none' }}
                >
                  <div className="issue-icon">
                    <CheckCircle2 size={18} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{check.title}</div>
                    <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{check.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Tab 4: Impact & Interactive Bullet Rewriter */}
      {activeTab === 'bullets' && (
        <div className="section-stack">
          <div className="two-col">
            <div className="card" style={{ padding: '18px 20px' }}>
              <div className="pillar-top">
                <span>Strong Action Verbs Ratio</span>
                <span className="pillar-val">{impact.actionVerbRatio}% ({impact.strongVerbCount}/{impact.totalBullets})</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${impact.actionVerbRatio}%`, background: barColor(impact.actionVerbRatio) }} />
              </div>
            </div>

            <div className="card" style={{ padding: '18px 20px' }}>
              <div className="pillar-top">
                <span>Quantified Metrics Ratio</span>
                <span className="pillar-val">{impact.metricsRatio}% ({impact.quantifiedCount}/{impact.totalBullets})</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${impact.metricsRatio}%`, background: barColor(impact.metricsRatio) }} />
              </div>
            </div>
          </div>

          {/* Interactive Custom Bullet Rewriter */}
          <section className="card" style={{ padding: '20px' }}>
            <h3 style={{ margin: '0 0 6px', fontSize: '1.02rem' }}>
              Interactive Bullet Point Optimizer (STAR Method)
            </h3>
            <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
              Paste any weak or generic resume bullet below to generate 3 metric-driven rewrites tailored to your target role.
            </p>
            <form onSubmit={handleRewriteCustom} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <input
                type="text"
                className="input-field"
                style={{ flex: 1, minWidth: '240px' }}
                placeholder="e.g., Worked on backend APIs and helped fix database performance bugs"
                value={customBullet}
                onChange={(e) => setCustomBullet(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={isRewriting || !customBullet.trim()}>
                {isRewriting ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Wand2 size={16} />}
                Optimize Bullet
              </button>
            </form>

            {customRewrites.length > 0 && (
              <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {customRewrites.map((rw, idx) => (
                  <div key={idx} style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '10px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center' }}>
                    <div>
                      <span className="tag tag-blue" style={{ marginBottom: '4px' }}>{rw.angle}</span>
                      <div style={{ fontSize: '0.9rem' }}>{rw.text}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleCopy(rw.text, `custom-${idx}`)}
                    >
                      {copiedId === `custom-${idx}` ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Auto-flagged bullets from uploaded resume */}
          <section className="section-stack">
            <h3 style={{ margin: '4px 0 0', fontSize: '1rem' }}>
              Suggested Upgrades for Bullets in Your Resume ({suggestions.bulletSuggestions?.length || 0})
            </h3>

            {(!suggestions.bulletSuggestions || suggestions.bulletSuggestions.length === 0) ? (
              <div className="card" style={{ padding: '20px', color: 'var(--emerald)', fontWeight: 600 }}>
                Your detected bullets already lead with strong action verbs and measurable impact!
              </div>
            ) : (
              suggestions.bulletSuggestions.map((item, idx) => (
                <article key={idx} className="card" style={{ padding: '18px 20px' }}>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                    {item.reasons.map((r, i) => (
                      <span key={i} className="tag tag-amber">{r}</span>
                    ))}
                  </div>
                  <div style={{ padding: '10px 12px', background: 'var(--rose-soft)', border: '1px solid var(--rose-border)', borderRadius: '8px', fontSize: '0.89rem', marginBottom: '12px' }}>
                    <strong>Original:</strong> {item.original}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {item.rewrites.map((rw, rIdx) => (
                      <div key={rIdx} style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', alignItems: 'center', padding: '10px 12px', background: 'var(--emerald-soft)', border: '1px solid var(--emerald-border)', borderRadius: '8px' }}>
                        <div style={{ fontSize: '0.89rem' }}>
                          <strong style={{ color: 'var(--emerald)' }}>{rw.angle}:</strong> {rw.text}
                        </div>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleCopy(rw.text, `b-${idx}-${rIdx}`)}
                        >
                          {copiedId === `b-${idx}-${rIdx}` ? <Check size={14} /> : <Copy size={14} />}
                        </button>
                      </div>
                    ))}
                  </div>
                </article>
              ))
            )}
          </section>
        </div>
      )}

      {/* Tab 5: Extracted ATS Text */}
      {activeTab === 'raw' && (
        <section className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.02rem' }}>ATS Plain-Text Extraction Preview</h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                This is the exact text extracted from <strong>{fileMeta?.fileName}</strong>. Check for scrambled columns or missing headers.
              </p>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleCopy(extractedText, 'raw')}>
              {copiedId === 'raw' ? <Check size={14} /> : <Copy size={14} />}
              Copy Extracted Text
            </button>
          </div>
          <pre className="extracted-preview">{extractedText}</pre>
        </section>
      )}
    </div>
  );
}
