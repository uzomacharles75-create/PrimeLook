import { useNavigate } from 'react-router-dom';
import { analysisResult } from './AnalysisLoadingScreen';

export default function ResultsScreen() {
  const navigate = useNavigate();
  const result = analysisResult;

  if (!result) {
    navigate('/upload'); return null;
  }

  const traits = [
    ['Symmetry', result.traits?.symmetry ?? 0],
    ['Jawline', result.traits?.jawline ?? 0],
    ['Eye Ratio', result.traits?.eye_ratio ?? 0],
    ['Skin Quality', result.traits?.skin_quality ?? 0],
    ['Feature Harmony', result.traits?.feature_harmony ?? 0],
  ] as [string, number][];

  const getLabel = (score: number) => {
    if (score >= 90) return 'Exceptional';
    if (score >= 80) return 'Excellent';
    if (score >= 70) return 'Above Average';
    if (score >= 55) return 'Average';
    return 'Below Average';
  };

  const circ = 2 * Math.PI * 52;
  const offset = circ - (result.overall_score / 100) * circ;

  return (
    <div className="screen results-screen">
      <div className="results-header">
        <button className="back-btn" onClick={() => navigate('/home')}>← Home</button>
        <p className="screen-tag">ANALYSIS COMPLETE</p>
        <h2>Your Look Score</h2>
      </div>

      {/* Score ring */}
      <div className="score-card">
        <div className="score-ring-wrap">
          <svg width="140" height="140" style={{ transform: 'rotate(-90deg)' }}>
            <circle cx="70" cy="70" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
            <circle
              cx="70" cy="70" r="52" fill="none"
              stroke="#ffffff" strokeWidth="8"
              strokeDasharray={circ} strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ filter: 'drop-shadow(0 0 10px rgba(255,255,255,0.6))', transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
            />
          </svg>
          <div className="score-center">
            <span className="score-number">{result.overall_score}</span>
            <span className="score-label">Score</span>
          </div>
        </div>

        <div className="badge-row">
          <span className="badge">Top {100 - (result.percentile ?? 50)}%</span>
          <span className="badge">{getLabel(result.overall_score)}</span>
        </div>

        {result.verdict && (
          <p className="verdict">"{result.verdict}"</p>
        )}
      </div>

      {/* Trait bars */}
      <div className="section">
        <h3>Feature Breakdown</h3>
        <div className="traits-card">
          {traits.map(([label, value]) => (
            <div key={label} className="trait-row">
              <span className="trait-label">{label}</span>
              <div className="trait-bar-track">
                <div className="trait-bar-fill" style={{ width: `${value}%` }} />
              </div>
              <span className="trait-value">{value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tags */}
      {result.detected_tags?.length > 0 && (
        <div className="section">
          <h3>Detected Traits</h3>
          <div className="tags-row">
            {result.detected_tags.map((tag: string) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </div>
      )}

      <div className="section">
        <button className="primary-btn" onClick={() => navigate('/upload')}>
          Analyze Another Photo
        </button>
        <button className="secondary-btn" onClick={() => navigate('/history')} style={{ marginTop: 10 }}>
          View History
        </button>
      </div>
    </div>
  );
}
