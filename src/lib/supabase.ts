import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient = supabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : (null as unknown as SupabaseClient);

export const SITE_URL =
  (import.meta.env.VITE_SITE_URL as string | undefined) ?? window.location.origin;

export function publicImageUrl(storagePath: string | null | undefined): string | null {
  if (!storagePath || !supabaseConfigured) return null;
  const { data } = supabase.storage.from('product-images').getPublicUrl(storagePath);
  return data.publicUrl || null;
}
