import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProfileScreen() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/welcome', { replace: true });
  };

  const displayName = profile?.display_name ?? user?.email?.split('@')[0] ?? 'User';
  const email = user?.email ?? '';
  const tier = profile?.tier ?? 'free';
  const used = profile?.analyses_used ?? 0;
  const limit = profile?.analyses_limit ?? 3;

  const settings = [
    { label: 'Notifications', icon: '🔔', action: () => {} },
    { label: 'Privacy', icon: '🔒', action: () => {} },
    { label: 'Help & Support', icon: '❓', action: () => {} },
    { label: 'Sign Out', icon: '🚪', action: handleSignOut, danger: true },
  ];

  return (
    <div className="screen profile-screen">
      <div className="screen-header">
        <h2>Profile</h2>
      </div>

      {/* Avatar + info */}
      <div className="profile-hero">
        <div className="avatar-wrap">
          <div className="avatar">
            {displayName[0]?.toUpperCase() ?? '?'}
          </div>
        </div>
        <h3 className="profile-name">{displayName}</h3>
        <p className="profile-email">{email}</p>
        <div className="badge-row" style={{ justifyContent: 'center', marginTop: 8 }}>
          {tier === 'premium' && <span className="badge">⭐ PRO</span>}
          <span className="badge">Member since {new Date(user?.created_at ?? '').getFullYear()}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        {[
          ['Analyses', used.toString()],
          ['Limit', `${limit}/mo`],
          ['Tier', tier === 'premium' ? 'Pro' : 'Free'],
        ].map(([label, val]) => (
          <div key={label} className="stat-cell">
            <p className="stat-val">{val}</p>
            <p className="stat-label">{label}</p>
          </div>
        ))}
      </div>

      {/* Settings list */}
      <div className="settings-list">
        {settings.map(({ label, icon, action, danger }) => (
          <button
            key={label}
            className="settings-item"
            onClick={action}
            style={{ color: danger ? '#FF6B6B' : undefined }}
          >
            <span className="settings-icon">{icon}</span>
            <span className="settings-label" style={{ color: danger ? '#FF6B6B' : undefined }}>{label}</span>
            <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: 16 }}>›</span>
          </button>
        ))}
      </div>
    </div>
  );
}
