import { useNavigate } from 'react-router-dom';

export default function WelcomeScreen() {
  const navigate = useNavigate();
  return (
    <div className="screen" style={{ alignItems:'center', justifyContent:'center', textAlign:'center' }}>
      <div style={{ width:72, height:72, borderRadius:20, background:'#fff', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:24, boxShadow:'0 0 30px rgba(255,255,255,0.25)' }}>
        <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:28, color:'#080808' }}>P</span>
      </div>
      <h1 style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:38, lineHeight:1.1 }}>
        Prime<span style={{ color:'rgba(255,255,255,0.4)' }}>Look</span>
      </h1>
      <p style={{ fontSize:11, color:'rgba(255,255,255,0.4)', letterSpacing:'0.2em', textTransform:'uppercase', margin:'10px 0 40px' }}>AI Appearance Analysis</p>
      <p style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:24, lineHeight:1.3, marginBottom:12 }}>Discover Your True Look Score</p>
      <p style={{ color:'rgba(255,255,255,0.45)', fontSize:14, lineHeight:1.7, marginBottom:48, fontWeight:300 }}>Advanced AI analyzes your facial features and gives you detailed, honest insights.</p>
      <button className="primary-btn" onClick={() => navigate('/auth')} style={{ marginBottom:12 }}>Get Started</button>
      <button className="secondary-btn" onClick={() => navigate('/auth')}>Sign In</button>
    </div>
  );
}
