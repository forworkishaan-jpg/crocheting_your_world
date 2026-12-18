import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import type { Session } from '@supabase/supabase-js';

interface AdminAuthContextValue {
  session: Session | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function checkAdmin(currentSession: Session | null) {
      if (!currentSession?.user) {
        return false;
      }
      const { data, error } = await supabase!
        .from('admin_users')
        .select('user_id')
        .eq('user_id', currentSession.user.id)
        .maybeSingle();
      return !error && !!data;
    }

    async function init() {
      if (!supabaseConfigured) {
        setLoading(false);
        return;
      }
      const { data } = await supabase!.auth.getSession();
      const current = data.session ?? null;
      if (cancelled) return;
      setSession(current);
      const admin = await checkAdmin(current);
      if (cancelled) return;
      setIsAdmin(admin);
      setLoading(false);
    }

    supabase!.auth.onAuthStateChange((_event, newSession) => {
      (async () => {
        setSession(newSession);
        const admin = await checkAdmin(newSession);
        if (cancelled) return;
        setIsAdmin(admin);
        setLoading(false);
      })();
    });

    init();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabaseConfigured) {
      return { error: 'Database connection is not configured.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      return {
        error:
          error.message === 'Invalid login credentials'
            ? 'Incorrect email or password.'
            : error.message === 'Email not confirmed'
              ? 'Please confirm your email address first.'
              : 'Could not sign in. Please try again.',
      };
    }
    return { error: null };
  }, []);

  const signOut = useCallback(async () => {
    if (supabaseConfigured) await supabase!.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({ session, isAdmin, loading, signIn, signOut }),
    [session, isAdmin, loading, signIn, signOut],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
