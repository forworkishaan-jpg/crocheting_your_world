import { useCallback, useEffect, useState } from 'react';
import { supabase, supabaseConfigured } from '@/lib/supabase';

const SETTINGS_ID = 1;

export const DEFAULT_SETTINGS = {
  business_name: 'Crocheting Your World',
  logo_path: null,
  business_description:
    'Hand-crocheted treasures made one stitch at a time — amigurumi, blankets, wearables and home decor, crafted with love and premium yarn.',
  contact_email: null as string | null,
  phone: null as string | null,
  address: null as string | null,
  social_links: {} as Record<string, string>,
  about_content: null as string | null,
  footer_text: null as string | null,
};

export type Settings = typeof DEFAULT_SETTINGS;

let cache: { data: Settings; at: number } | null = null;
const TTL = 60_000;

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(cache?.data ?? DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(!cache);

  const load = useCallback(async (force = false) => {
    if (cache && !force && Date.now() - cache.at < TTL) {
      setSettings(cache.data);
      setLoading(false);
      return;
    }
    setLoading(true);
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', SETTINGS_ID)
      .maybeSingle();
    if (!error && data) {
      const merged: Settings = {
        ...DEFAULT_SETTINGS,
        ...data,
        social_links: (data.social_links ?? {}) as Record<string, string>,
      };
      cache = { data: merged, at: Date.now() };
      setSettings(merged);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const refresh = useCallback(() => load(true), [load]);

  return { settings, loading, refresh };
}
