// src/lib/supabase.js
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rqhjshztxyzxcuggitvq.supabase.co';
const supabaseAnonKey = 'sb_publishable_QKhdw6GmnU15_TKP4MKyWQ__gttIVN5';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);