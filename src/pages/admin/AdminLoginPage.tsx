import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Lock } from 'lucide-react';
import { useAdminAuth } from '@/context/AdminAuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { usePageTitle } from '@/hooks/usePageMeta';

export function AdminLoginPage() {
  usePageTitle('Owner Sign In');
  const { signIn } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: signInError } = await signIn(email.trim(), password);
    setBusy(false);
    if (signInError) {
      setError(signInError);
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-100 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-teal-800 text-white">
            <ShoppingBag className="h-6 w-6" strokeWidth={1.6} aria-hidden />
          </span>
          <h1 className="mt-4 font-serif text-2xl text-stone-900">Crochetting Your World</h1>
          <p className="mt-1 text-sm text-stone-500">Owner dashboard sign in</p>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="space-y-5">
            <Input
              id="admin-email"
              label="Email Address"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input
              id="admin-password"
              label="Password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700" role="alert">
                <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                {error}
              </div>
            )}
            <Button type="submit" loading={busy} className="w-full" size="lg">
              Sign In
            </Button>
          </div>
        </form>

        <p className="mt-6 text-center text-xs leading-relaxed text-stone-400">
          This dashboard is for the store owner only. Access is limited to approved administrator
          accounts.
        </p>
      </div>
    </div>
  );
}
