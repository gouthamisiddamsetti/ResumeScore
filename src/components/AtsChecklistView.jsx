import { useState } from 'react';
import { CheckSquare, Square, RotateCcw } from 'lucide-react';

const CHECKLIST_GROUPS = [
  {
    group: 'ATS Formatting & File Hygiene',
    items: [
      { id: 'f1', text: 'Export as a selectable-text PDF or standard .docx (never an image/Canva screenshot PDF).' },
      { id: 'f2', text: 'Use a clean single-column layout without multi-column tables, text boxes, or sidebars.' },
      { id: 'f3', text: 'Include plain-text Email, Phone, and LinkedIn/GitHub links in the document body (not trapped in header/footer).' },
      { id: 'f4', text: 'Use standard headings: Summary, Experience, Skills, Education.' },
      { id: 'f5', text: 'Keep date formats uniform across all roles and degrees (e.g., "Jan 2023 – Present").' }
    ]
  },
  {
    group: 'Job-Description Keyword Alignment',
    items: [
      { id: 'k1', text: 'Mirror exact required technologies and tools from the job description (including both acronyms and full names).' },
      { id: 'k2', text: 'Highlight top 4–6 matching skills inside your Professional Summary and top role.' },
      { id: 'k3', text: 'Ensure every critical required skill listed in Skills also appears with real context in Experience or Projects.' }
    ]
  },
  {
    group: 'Impact & Recruiter Scannability',
    items: [
      { id: 'i1', text: 'Start every bullet point with a strong past/present action verb (Architected, Reduced, Shipped, Automated).' },
      { id: 'i2', text: 'Quantify at least 50% of bullets with %, $, latency, throughput, or user scale metrics.' },
      { id: 'i3', text: 'Omit first-person pronouns ("I", "my", "me") and keep bullets crisp (1–2 lines).' },
      { id: 'i4', text: 'Target 1 page for <7 years experience and at most 2 pages for senior/staff profiles.' }
    ]
  }
];

export default function AtsChecklistView() {
  const [checked, setChecked] = useState({});

  const total = CHECKLIST_GROUPS.reduce((acc, g) => acc + g.items.length, 0);
  const completed = Object.values(checked).filter(Boolean).length;

  const toggle = (id) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <div className="section-stack">
      <div className="hero-header" style={{ marginBottom: '8px' }}>
        <div>
          <h1 className="hero-title" style={{ fontSize: '1.6rem' }}>Pre-Submission ATS Quality Checklist</h1>
          <p className="hero-subtitle">
            Use this quick verification list before submitting each tailored job application.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="tag tag-emerald" style={{ fontSize: '0.88rem', padding: '6px 12px' }}>
            {completed} / {total} Completed
          </span>
          {completed > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setChecked({})}>
              <RotateCcw size={14} />
              Reset
            </button>
          )}
        </div>
      </div>

      {CHECKLIST_GROUPS.map((group) => (
        <section key={group.group} className="card" style={{ padding: '20px' }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 700 }}>{group.group}</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {group.items.map((item) => {
              const isDone = Boolean(checked[item.id]);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggle(item.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '12px',
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: '10px',
                    border: `1px solid ${isDone ? 'var(--emerald-border)' : 'var(--border)'}`,
                    background: isDone ? 'var(--emerald-soft)' : 'var(--bg-subtle)',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    fontSize: '0.92rem'
                  }}
                >
                  {isDone ? (
                    <CheckSquare size={18} color="#059669" style={{ flexShrink: 0, marginTop: '2px' }} />
                  ) : (
                    <Square size={18} color="#64748b" style={{ flexShrink: 0, marginTop: '2px' }} />
                  )}
                  <span style={{ textDecoration: isDone ? 'line-through' : 'none', opacity: isDone ? 0.78 : 1 }}>
                    {item.text}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
