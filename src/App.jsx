import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import Navbar from './components/Navbar';
import UploadWorkspace from './components/UploadWorkspace';
import ResultsDashboard from './components/ResultsDashboard';
import HistoryView from './components/HistoryView';
import AtsChecklistView from './components/AtsChecklistView';

export default function App() {
  const [activeView, setActiveView] = useState('analyzer');
  const [presets, setPresets] = useState([]);
  const [history, setHistory] = useState([]);

  // Analyzer input state
  const [inputMode, setInputMode] = useState('upload');
  const [selectedFile, setSelectedFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [jobDescription, setJobDescription] = useState('');

  // Results & UI state
  const [report, setReport] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch('/api/history');
      if (!res.ok) return;
      const data = await res.json();
      setHistory(data.analyses || []);
    } catch {
      // Non-fatal
    }
  };

  useEffect(() => {
    fetch('/api/samples')
      .then((r) => r.json())
      .then((data) => setPresets(data.presets || []))
      .catch(() => {});
    fetchHistory();
  }, []);

  const handleApplyPreset = (preset) => {
    setError('');
    setSelectedFile(null);
    setInputMode('paste');
    setResumeText(preset.resumeText);
    setJobTitle(preset.jobTitle);
    setJobDescription(preset.jobDescription);
    setReport(null);
    setActiveView('analyzer');
    showToast(`Loaded sample: ${preset.label}`);
  };

  const handleAnalyze = async () => {
    setError('');
    setIsAnalyzing(true);
    try {
      let response;
      if (inputMode === 'upload' && selectedFile) {
        const formData = new FormData();
        formData.append('resume', selectedFile);
        formData.append('jobTitle', jobTitle);
        formData.append('jobDescription', jobDescription);
        response = await fetch('/api/analyze', {
          method: 'POST',
          body: formData
        });
      } else {
        response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            resumeText,
            fileName: 'Pasted Resume',
            jobTitle,
            jobDescription
          })
        });
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Analysis failed.');
      }

      setReport(data);
      fetchHistory();
    } catch (err) {
      setError(err.message || 'Unable to analyze resume.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleOpenHistoryReport = async (id) => {
    try {
      const res = await fetch(`/api/history/${id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not load report');
      setReport(data.report);
      setActiveView('analyzer');
    } catch (err) {
      showToast(err.message);
    }
  };

  const handleDeleteScan = async (id) => {
    try {
      const res = await fetch(`/api/history/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setHistory((prev) => prev.filter((item) => item.id !== id));
        showToast('Scan removed from history');
      }
    } catch {
      showToast('Failed to remove scan');
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          if (view === 'history') fetchHistory();
        }}
        historyCount={history.length}
      />

      <main className="main-container">
        {activeView === 'analyzer' && !report && (
          <UploadWorkspace
            presets={presets}
            selectedFile={selectedFile}
            onSelectFile={setSelectedFile}
            resumeText={resumeText}
            onChangeResumeText={setResumeText}
            jobTitle={jobTitle}
            onChangeJobTitle={setJobTitle}
            jobDescription={jobDescription}
            onChangeJobDescription={setJobDescription}
            inputMode={inputMode}
            onChangeInputMode={setInputMode}
            onApplyPreset={handleApplyPreset}
            onAnalyze={handleAnalyze}
            isAnalyzing={isAnalyzing}
            error={error}
          />
        )}

        {activeView === 'analyzer' && report && (
          <ResultsDashboard
            report={report}
            onBackToEdit={() => setReport(null)}
            onNotify={showToast}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            history={history}
            onOpenReport={handleOpenHistoryReport}
            onDeleteScan={handleDeleteScan}
          />
        )}

        {activeView === 'checklist' && <AtsChecklistView />}
      </main>

      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={16} color="#34d399" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
