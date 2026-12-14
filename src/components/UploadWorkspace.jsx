import { useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  X,
  Briefcase,
  Sparkles,
  Zap,
  Loader2,
  AlertCircle
} from 'lucide-react';

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UploadWorkspace({
  presets,
  selectedFile,
  onSelectFile,
  resumeText,
  onChangeResumeText,
  jobTitle,
  onChangeJobTitle,
  jobDescription,
  onChangeJobDescription,
  inputMode,
  onChangeInputMode,
  onApplyPreset,
  onAnalyze,
  isAnalyzing,
  error
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      onSelectFile(file);
      onChangeInputMode('upload');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      onSelectFile(file);
    }
  };

  const canAnalyze =
    !isAnalyzing &&
    ((inputMode === 'upload' && Boolean(selectedFile)) ||
      (inputMode === 'paste' && resumeText.trim().length > 0));

  return (
    <div>
      <div className="hero-header">
        <div>
          <span className="hero-eyebrow">
            <Sparkles size={13} />
            ATS + Keyword + Formatting Quality Engine
          </span>
          <h1 className="hero-title">Analyze your resume before recruiters do.</h1>
          <p className="hero-subtitle">
            Upload your PDF, DOCX, or TXT resume alongside a target job description to uncover missing skills,
            formatting blockers, keyword gaps, and tailored bullet improvements.
          </p>
        </div>
      </div>

      {presets.length > 0 && (
        <div className="presets-bar">
          <span className="presets-label">
            <Zap size={14} color="#2563eb" />
            Try 1-Click Sample:
          </span>
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className="preset-btn"
              onClick={() => onApplyPreset(preset)}
            >
              <span>{preset.label}</span>
              <span className="preset-pill">{preset.badge}</span>
            </button>
          ))}
        </div>
      )}

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="workspace-grid">
        {/* Left Panel: Resume Upload or Paste */}
        <section className="card panel-card">
          <div className="panel-header">
            <h2 className="panel-title">
              <FileText size={18} color="#2563eb" />
              1. Your Resume
            </h2>
            <div className="mode-switch">
              <button
                type="button"
                className={`mode-btn ${inputMode === 'upload' ? 'active' : ''}`}
                onClick={() => onChangeInputMode('upload')}
              >
                Upload File
              </button>
              <button
                type="button"
                className={`mode-btn ${inputMode === 'paste' ? 'active' : ''}`}
                onClick={() => onChangeInputMode('paste')}
              >
                Paste Text
              </button>
            </div>
          </div>

          {inputMode === 'upload' ? (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt,.md"
                style={{ display: 'none' }}
                onChange={handleFileChange}
              />

              {selectedFile ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }}>
                  <div className="file-selected-card">
                    <div className="file-selected-info">
                      <FileText size={26} color="#059669" />
                      <div>
                        <div className="file-selected-name">{selectedFile.name}</div>
                        <div className="file-selected-meta">
                          Ready for parsing • {formatBytes(selectedFile.size)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => {
                        onSelectFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      aria-label="Remove uploaded file"
                    >
                      <X size={16} />
                      Remove
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Replace with another file
                  </button>
                </div>
              ) : (
                <div
                  className={`dropzone ${isDragging ? 'dragging' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                  }}
                >
                  <div className="dropzone-icon">
                    <UploadCloud size={26} />
                  </div>
                  <p className="dropzone-title">Drag &amp; drop your resume here, or click to browse</p>
                  <p className="dropzone-sub">Maximum file size 5 MB • Instant text &amp; structure extraction</p>
                  <div className="format-chips">
                    <span className="format-chip">.PDF</span>
                    <span className="format-chip">.DOCX</span>
                    <span className="format-chip">.TXT</span>
                    <span className="format-chip">.MD</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
              <label className="field-label" htmlFor="resume-text-input">
                Paste plain-text resume content ({resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0} words)
              </label>
              <textarea
                id="resume-text-input"
                className="textarea-field"
                style={{ flex: 1, minHeight: '290px' }}
                placeholder="Paste your full resume text here (Header, Summary, Experience, Skills, Education)..."
                value={resumeText}
                onChange={(e) => onChangeResumeText(e.target.value)}
              />
            </div>
          )}
        </section>

        {/* Right Panel: Target Job Description */}
        <section className="card panel-card">
          <div className="panel-header">
            <h2 className="panel-title">
              <Briefcase size={18} color="#059669" />
              2. Target Job Description
            </h2>
            <span className="tag tag-slate">Optional for general audit</span>
          </div>

          <div>
            <label className="field-label" htmlFor="job-title-input">
              Target Job Title
            </label>
            <input
              id="job-title-input"
              type="text"
              className="input-field"
              placeholder="e.g., Senior Full-Stack Engineer"
              value={jobTitle}
              onChange={(e) => onChangeJobTitle(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
            <label className="field-label" htmlFor="jd-text-input">
              Paste Job Posting / Requirements ({jobDescription.trim() ? jobDescription.trim().split(/\s+/).length : 0} words)
            </label>
            <textarea
              id="jd-text-input"
              className="textarea-field"
              style={{ flex: 1, minHeight: '220px' }}
              placeholder="Paste the target job description here to measure skill gaps, required vs. preferred matches, and missing keywords..."
              value={jobDescription}
              onChange={(e) => onChangeJobDescription(e.target.value)}
            />
          </div>
        </section>
      </div>

      <div className="analyze-footer">
        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
          Checks <strong>40+ ATS formatting rules</strong>, <strong>80+ technical &amp; soft skills</strong>,{' '}
          <strong>JD keyword gaps</strong>, and <strong>bullet impact metrics</strong>.
        </div>

        <button
          type="button"
          className="btn btn-primary analyze-cta"
          disabled={!canAnalyze}
          onClick={onAnalyze}
        >
          {isAnalyzing ? (
            <>
              <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
              Analyzing Resume...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze Resume Quality
            </>
          )}
        </button>
      </div>
    </div>
  );
}
