import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://eisvkmafwnzowvkvfolo.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVpc3ZrbWFmd256b3d2a3Zmb2xvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY5MzAwMzgsImV4cCI6MjA5MjUwNjAzOH0.gRoUrUEl_FoZVMWMiDIgILffVLMvXKOGrqDoe_Txtic';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Edge Function URL for AI analysis
export const ANALYZE_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/analyze`;

export default supabase;
