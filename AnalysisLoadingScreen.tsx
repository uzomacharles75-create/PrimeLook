import { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { uploadImage, runAnalysis, saveAnalysis } from '../../services/analysisService';
import { useAuth } from '../context/AuthContext';

// Global store so ResultsScreen can access the result
export let analysisResult: any = null;

const STAGES = [
  'Detecting facial landmarks...',
  'Analyzing symmetry...',
  'Scoring feature proportions...',
  'Generating your report...',
];

export default function AnalysisLoadingScreen() {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    const file: File = location.state?.file;
    if (!file || !user) { navigate('/upload'); return; }

    runPipeline(file);
  }, []);

  const runPipeline = async (file: File) => {
    try {
      // Stage 1 — upload (0→40%)
      setStageIndex(0);
      animateTo(40, 1200);
      const { path, url } = await uploadImage(file, user!.id);

      // Stage 2 — analyze (40→85%)
      setStageIndex(1);
      animateTo(85, 2000);
      const result = await runAnalysis(url);

      // Stage 3 — save (85→100%)
      setStageIndex(3);
      animateTo(100, 600);
      const saved = await saveAnalysis(user!.id, path, url, result);
      analysisResult = saved;

      // Refresh profile (updates analyses_used count)
      await refreshProfile();

      setTimeout(() => navigate('/results'), 500);

    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    }
  };

  const animateTo = (target: number, duration: number) => {
    const start = Date.now();
    const startVal = progress;
    const tick = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min(elapsed / duration, 1);
      const val = Math.round(startVal + (target - startVal) * pct);
      setProgress(val);
      if (pct < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if (error) {
    return (
      <div className="screen center-screen">
        <span style={{ fontSize: 48 }}>⚠️</span>
        <h3 style={{ color: '#fff', marginTop: 16 }}>Analysis Failed</h3>
        <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: 8, textAlign: 'center' }}>{error}</p>
        <button className="primary-btn" style={{ marginTop: 24 }} onClick={() => navigate('/upload')}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="screen center-screen">
      {/* Pulsing robot */}
      <div className="analysis-orb">
        <span style={{ fontSize: 44 }}>🤖</span>
      </div>

      <h2 style={{ marginTop: 24 }}>Analyzing...</h2>
      <p className="subtitle" style={{ minHeight: 20 }}>{STAGES[stageIndex]}</p>

      {/* Progress bar */}
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
      <p className="progress-pct">{progress}%</p>

      {/* Stage checklist */}
      <div className="stage-list">
        {STAGES.map((s, i) => (
          <div key={i} className={`stage-item ${i <= stageIndex ? 'active' : ''}`}>
            <div className={`stage-dot ${i < stageIndex ? 'done' : ''}`}>
              {i < stageIndex ? '✓' : ''}
            </div>
            <span>{s}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
