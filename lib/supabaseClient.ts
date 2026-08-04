import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase Environment Variables inside .env.local');
}

// // 🌐 The single instance your entire app will use to read/write data!
// export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Fallback empty client သို့မဟုတ် Function နဲ့မှ ခေါ်ယူအောင် ပြင်ပါ
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
);