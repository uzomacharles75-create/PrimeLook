import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchHistory, SavedAnalysis } from '../../services/analysisService';

export default function HistoryScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState<SavedAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchHistory(user.id)
      .then(setAnalyses)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [user]);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="screen history-screen">
      <div className="screen-header">
        <h2>History</h2>
      </div>

      {loading && (
        <div className="center-content">
          <p style={{ color: 'rgba(255,255,255,0.4)' }}>Loading...</p>
        </div>
      )}

      {error && (
        <div className="center-content">
          <p style={{ color: '#FF6B6B' }}>{error}</p>
        </div>
      )}

      {!loading && !error && analyses.length === 0 && (
        <div className="center-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <span style={{ fontSize: 48 }}>📸</span>
          <p style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>No analyses yet.<br />Upload your first photo!</p>
          <button className="primary-btn" onClick={() => navigate('/upload')}>Get Started</button>
        </div>
      )}

      <div className="history-list">
        {analyses.map((a) => (
          <div key={a.id} className="history-item">
            <div className="history-score-badge">
              <span>{a.overall_score}</span>
            </div>
            <div className="history-info">
              <p className="history-label">{a.label}</p>
              <p className="history-date">{formatDate(a.created_at)}</p>
            </div>
            <div className="history-mini-ring">
              <svg width="36" height="36" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="14" fill="none"
                  stroke="#ffffff" strokeWidth="3"
                  strokeDasharray={87.96}
                  strokeDashoffset={87.96 * (1 - a.overall_score / 100)}
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 3px rgba(255,255,255,0.5))' }}
                />
              </svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
