import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Do not throw at module evaluation time: builds can import this client before
// their deployment environment has been configured.
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// // 🌐 The single instance your entire app will use to read/write data!
// export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Fallback empty client သို့မဟုတ် Function နဲ့မှ ခေါ်ယူအောင် ပြင်ပါ
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);
