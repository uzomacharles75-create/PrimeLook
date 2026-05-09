import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { uploadImage, runAnalysis, saveAnalysis } from '../../services/analysisService';

// Store result globally so ResultsScreen can read it
export let latestAnalysis: any = null;

export default function UploadPhotoScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (f: File) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
      setError('Please upload a JPEG, PNG or WebP image.'); return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError('Image must be under 10MB.'); return;
    }
    setError(null);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleAnalyze = async () => {
    if (!file || !user) return;
    // Navigate to loading screen and kick off analysis
    navigate('/loading', { state: { file, userId: user.id } });
  };

  return (
    <div className="screen upload-screen">
      <button className="back-btn" onClick={() => navigate('/home')}>← Back</button>
      <h2>Upload Photo</h2>
      <p className="subtitle">Use a clear, front-facing photo for best results</p>

      {/* Drop zone */}
      <div
        className="drop-zone"
        onClick={() => fileInputRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      >
        {preview ? (
          <img src={preview} alt="Preview" className="preview-img" />
        ) : (
          <>
            <span className="upload-icon">📸</span>
            <p className="upload-label">Tap to Upload</p>
            <p className="upload-sub">PNG, JPG up to 10MB</p>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        style={{ display: 'none' }}
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />

      {error && <p className="error-text">{error}</p>}

      {/* Camera / Gallery shortcuts */}
      {!preview && (
        <div className="upload-options">
          <button className="option-btn" onClick={() => fileInputRef.current?.click()}>
            <span>📷</span><span>Camera</span>
          </button>
          <button className="option-btn" onClick={() => fileInputRef.current?.click()}>
            <span>🖼️</span><span>Gallery</span>
          </button>
        </div>
      )}

      {preview && (
        <button className="primary-btn" onClick={handleAnalyze}>
          ✦ Analyze This Photo
        </button>
      )}

      {preview && (
        <button className="secondary-btn" onClick={() => { setFile(null); setPreview(null); }}>
          Choose Different Photo
        </button>
      )}
    </div>
  );
}
