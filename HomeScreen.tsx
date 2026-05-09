import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchHistory, SavedAnalysis } from '../../services/analysisService';

export default function HomeScreen() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [recent, setRecent] = useState<SavedAnalysis[]>([]);
  const [bestScore, setBestScore] = useState<number | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchHistory(user.id).then(data => {
      setRecent(data.slice(0, 3));
      if (data.length > 0) {
        setBestScore(Math.max(...data.map(a => a.overall_score)));
      }
    });
  }, [user]);

  const displayName = profile?.display_name ?? user?.email?.split('@')[0] ?? 'User';
  const usedCount = profile?.analyses_used ?? 0;
  const limitCount = profile?.analyses_limit ?? 3;
  const tier = profile?.tier ?? 'free';

  const circ = 2 * Math.PI * 52;

  return (
    <div className="screen home-screen">
      {/* Header */}
      <div className="home-header">
        <div>
          <p className="greeting">Good morning 👋</p>
          <h2 className="username">{displayName}</h2>
        </div>
        <div className="header-actions">
          {tier === 'premium' && <span className="premium-chip">⭐ PRO</span>}
        </div>
      </div>

      {/* Best score card */}
      <div className="score-summary-card">
        <p className="card-label">YOUR BEST SCORE</p>

        {bestScore !== null ? (
          <>
            <div className="score-ring-wrap" style={{ margin: '8px auto' }}>
              <svg width="130" height="130" style={{ transform: 'rotate(-90deg)' }}>
                <circle cx="65" cy="65" r="52" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="7" />
                <circle
                  cx="65" cy="65" r="52" fill="none"
                  stroke="#ffffff" strokeWidth="7"
                  strokeDasharray={circ} strokeDashoffset={circ - (bestScore / 100) * circ}
                  strokeLinecap="round"
                  style={{ filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.5))' }}
                />
              </svg>
              <div className="score-center">
                <span className="score-number">{bestScore}</span>
                <span className="score-label">Score</span>
              </div>
            </div>
          </>
        ) : (
          <div style={{ padding: '24px 0', textAlign: 'center' }}>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>No analyses yet</p>
          </div>
        )}

        {/* Usage meter for free tier */}
        {tier === 'free' && (
          <div className="usage-bar-wrap">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>Free uses this month</span>
              <span style={{ fontSize: 11, color: '#fff', fontWeight: 600 }}>{usedCount}/{limitCount}</span>
            </div>
            <div style={{ height: 3, background: 'rgba(255,255,255,0.08)', borderRadius: 99 }}>
              <div style={{ height: '100%', width: `${(usedCount/limitCount)*100}%`, background: '#fff', borderRadius: 99, boxShadow: '0 0 8px rgba(255,255,255,0.4)' }} />
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <button className="primary-btn" onClick={() => navigate('/upload')}>
        ✦ Analyze New Photo
      </button>

      {/* Recent */}
      <div className="section">
        <div className="section-header">
          <h3>Recent Analyses</h3>
          <button className="text-btn" onClick={() => navigate('/history')}>See all →</button>
        </div>

        {recent.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>
            No analyses yet — upload your first photo!
          </p>
        ) : (
          <div className="recent-list">
            {recent.map(a => (
              <div key={a.id} className="recent-item">
                <div className="recent-score">{a.overall_score}</div>
                <div className="recent-info">
                  <p className="recent-label">{a.label}</p>
                  <p className="recent-date">{new Date(a.created_at).toLocaleDateString()}</p>
                </div>
                <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 18 }}>›</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upgrade nudge for free users */}
      {tier === 'free' && usedCount >= limitCount && (
        <div className="upgrade-banner">
          <div className="upgrade-icon">★</div>
          <div>
            <p className="upgrade-title">Limit Reached</p>
            <p className="upgrade-sub">Upgrade to Premium for unlimited analyses</p>
          </div>
          <span style={{ color: 'rgba(255,255,255,0.4)' }}>›</span>
        </div>
      )}
    </div>
  );
}
