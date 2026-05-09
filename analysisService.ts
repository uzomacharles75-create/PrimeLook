import { supabase, ANALYZE_FUNCTION_URL } from '../lib/supabase';

export interface TraitScores {
  symmetry: number;
  jawline: number;
  eye_ratio: number;
  skin_quality: number;
  feature_harmony: number;
}

export interface AnalysisResult {
  overall_score: number;
  traits: TraitScores;
  detected_tags: string[];
  verdict: string;
  percentile: number;
  processing_ms?: number;
}

export interface SavedAnalysis extends AnalysisResult {
  id: string;
  user_id: string;
  image_path: string;
  image_url: string;
  label: string;
  created_at: string;
}

// ── Upload image to Supabase Storage ──────────────────────────
export async function uploadImage(file: File, userId: string): Promise<{ path: string; url: string }> {
  // Resize client-side first
  const resized = await resizeImage(file);
  const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;

  const { error } = await supabase.storage
    .from('analysis-images')
    .upload(path, resized, { contentType: 'image/jpeg', upsert: false });

  if (error) throw new Error(`Upload failed: ${error.message}`);

  const { data: urlData } = await supabase.storage
    .from('analysis-images')
    .createSignedUrl(path, 60 * 60 * 24 * 365);

  if (!urlData) throw new Error('Failed to get image URL');
  return { path, url: urlData.signedUrl };
}

// ── Call the Gemini Edge Function ─────────────────────────────
export async function runAnalysis(imageUrl: string): Promise<AnalysisResult> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const res = await fetch(ANALYZE_FUNCTION_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ imageUrl }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Analysis failed. Please try again.');
  }

  return res.json();
}

// ── Save result to DB ─────────────────────────────────────────
export async function saveAnalysis(
  userId: string,
  imagePath: string,
  imageUrl: string,
  result: AnalysisResult
): Promise<SavedAnalysis> {
  const { data, error } = await supabase
    .from('analyses')
    .insert({
      user_id: userId,
      image_path: imagePath,
      image_url: imageUrl,
      overall_score: result.overall_score,
      traits: result.traits,
      detected_tags: result.detected_tags,
      verdict: result.verdict,
      percentile: result.percentile,
      processing_ms: result.processing_ms,
      label: 'Analysis',
      model_version: 'gemini-2.5-flash',
    })
    .select()
    .single();

  if (error) throw new Error(`Failed to save: ${error.message}`);
  return data as SavedAnalysis;
}

// ── Fetch history ─────────────────────────────────────────────
export async function fetchHistory(userId: string): Promise<SavedAnalysis[]> {
  const { data, error } = await supabase
    .from('analyses')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw new Error(error.message);
  return (data ?? []) as SavedAnalysis[];
}

// ── Resize image before upload ────────────────────────────────
async function resizeImage(file: File, maxPx = 1024, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxPx || height > maxPx) {
        const r = Math.min(maxPx / width, maxPx / height);
        width = Math.round(width * r);
        height = Math.round(height * r);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      canvas.getContext('2d')!.drawImage(img, 0, 0, width, height);
      canvas.toBlob(b => b ? resolve(b) : reject(new Error('Resize failed')), 'image/jpeg', quality);
    };
    img.onerror = () => reject(new Error('Image load failed'));
    img.src = url;
  });
}
