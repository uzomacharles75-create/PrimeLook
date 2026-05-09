import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { routes } from './routes';

// Auth gate — redirects to /auth if not signed in
function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) navigate('/auth', { replace: true });
  }, [user, loading, navigate]);

  if (loading) return <LoadingSpinner />;
  return <>{children}</>;
}

function LoadingSpinner() {
  return (
    <div style={{
      width: '100vw', height: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: '#080808',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        border: '3px solid rgba(255,255,255,0.1)',
        borderTop: '3px solid #ffffff',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/auth" element={
        user ? <Navigate to="/home" replace /> : <routes.AuthScreen />
      } />
      <Route path="/welcome" element={<routes.WelcomeScreen />} />

      {/* Protected routes */}
      <Route path="/home" element={<AuthGate><routes.HomeScreen /></AuthGate>} />
      <Route path="/upload" element={<AuthGate><routes.UploadPhotoScreen /></AuthGate>} />
      <Route path="/loading" element={<AuthGate><routes.AnalysisLoadingScreen /></AuthGate>} />
      <Route path="/results" element={<AuthGate><routes.ResultsScreen /></AuthGate>} />
      <Route path="/history" element={<AuthGate><routes.HistoryScreen /></AuthGate>} />
      <Route path="/profile" element={<AuthGate><routes.ProfileScreen /></AuthGate>} />

      {/* Default */}
      <Route path="*" element={<Navigate to={user ? '/home' : '/welcome'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
