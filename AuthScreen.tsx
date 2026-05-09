import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthScreen() {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin'|'signup'>('signin');
  const [form, setForm] = useState({ email: '', password: '', name: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);

  const handleSubmit = async () => {
    setError(null); setLoading(true);
    const result = mode === 'signup'
      ? await signUp(form.email, form.password, form.name)
      : await signIn(form.email, form.password);
    setLoading(false);
    if (result.error) setError(result.error);
    else navigate('/home', { replace: true });
  };

  return (
    <div className="screen">
      <h2>{mode === 'signin' ? 'Welcome back' : 'Create account'}</h2>
      <div style={{ display:'flex', flexDirection:'column', gap:12, marginTop:24 }}>
        {mode === 'signup' && (
          <input style={inputStyle} type="text" placeholder="Full name"
            value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        )}
        <input style={inputStyle} type="email" placeholder="Email address"
          value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
        <input style={inputStyle} type="password" placeholder="Password"
          value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()} />
      </div>
      {error && <p style={{ color:'#FF6B6B', fontSize:13, marginTop:8 }}>{error}</p>}
      <button style={btnStyle} onClick={handleSubmit} disabled={loading}>
        {loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Account'}
      </button>
      <button style={{ ...btnStyle, background:'transparent', border:'1px solid rgba(255,255,255,0.15)', marginTop:10, display:'flex', alignItems:'center', justifyContent:'center', gap:10 }} onClick={() => signInWithGoogle()}>
        Continue with Google
      </button>
      <p style={{ color:'rgba(255,255,255,0.4)', fontSize:13, textAlign:'center', marginTop:20 }}>
        {mode === 'signin' ? "No account? " : 'Have an account? '}
        <button onClick={() => setMode(m => m==='signin'?'signup':'signin')} style={{ background:'none', border:'none', color:'#fff', cursor:'pointer', fontWeight:600, textDecoration:'underline' }}>
          {mode === 'signin' ? 'Sign up' : 'Sign in'}
        </button>
      </p>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  height:50, borderRadius:12, background:'#141414',
  border:'1px solid rgba(255,255,255,0.12)', color:'#fff',
  fontSize:14, padding:'0 16px', outline:'none', width:'100%', boxSizing:'border-box'
};
const btnStyle: React.CSSProperties = {
  width:'100%', height:52, borderRadius:14, background:'#fff',
  border:'none', cursor:'pointer', fontWeight:700, fontSize:15,
  color:'#080808', marginTop:16
};
