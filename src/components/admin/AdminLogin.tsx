import { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from '../../data/seedData';
import { signInAdmin, type AuthSession } from '../../lib/repository';
import { isSupabaseConfigured } from '../../lib/supabase';

interface AdminLoginProps {
  brandName: string;
  onAuthenticated: (session: AuthSession) => void;
  onBackToSite: () => void;
}

export function AdminLogin({
  brandName,
  onAuthenticated,
  onBackToSite,
}: AdminLoginProps) {
  const [email, setEmail] = useState(
    isSupabaseConfigured ? '' : DEMO_ADMIN_EMAIL
  );
  const [password, setPassword] = useState(
    isSupabaseConfigured ? '' : DEMO_ADMIN_PASSWORD
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await signInAdmin(email, password);
      onAuthenticated(session);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070707] text-[#F4F2EE] flex flex-col">
      <div className="px-5 sm:px-8 h-16 flex items-center justify-between border-b border-[#1E1E21]">
        <button
          type="button"
          onClick={onBackToSite}
          className="inline-flex items-center gap-2 text-xs text-[#A19E98] hover:text-[#F4F2EE] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Public Site
        </button>
        <span className="text-xs text-[#8E8A82]">
          {isSupabaseConfigured ? 'Supabase Auth' : 'Demo LocalStorage Mode'}
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center p-5">
        <div className="w-full max-w-md bg-[#0E0E10] border border-[#242427] p-7 sm:p-10">
          <div className="flex items-center gap-2.5 text-[#D4AF6A] text-xs mb-4">
            <Lock className="w-4 h-4" />
            <span>Protected Studio Access</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl text-[#F4F2EE] leading-tight">
            Admin Sign In
          </h1>
          <p className="mt-2 text-sm text-[#A19E98]">
            Manage galleries, publish films, review client bookings, and update
            settings for {brandName}.
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs text-[#A19E98] mb-2"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@htetaungstudio.com"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs text-[#A19E98] mb-2"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 text-sm bg-[#09090B] border border-[#26262A] text-[#F4F2EE] placeholder:text-[#5F5D59] focus:outline-none focus:border-[#D4AF6A]"
              />
            </div>

            {error && (
              <p className="text-xs text-rose-400" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 text-sm font-semibold bg-[#D4AF6A] text-[#0A0908] hover:bg-[#E2C284] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? 'Signing In...' : 'Sign In to Admin Studio'}
            </button>
          </form>

          {!isSupabaseConfigured && (
            <div className="mt-7 pt-6 border-t border-[#1E1E21] text-xs text-[#A19E98] space-y-2">
              <p className="text-[#F4F2EE] font-medium">
                Demo Mode Login Credentials
              </p>
              <div className="font-mono text-[11px] bg-[#09090B] border border-[#222226] p-3 space-y-1">
                <div>Email: {DEMO_ADMIN_EMAIL}</div>
                <div>Password: {DEMO_ADMIN_PASSWORD}</div>
              </div>
              <p className="text-[#8E8A82] leading-relaxed">
                Changes and uploads are saved locally in this browser. Connect
                Supabase keys in <span className="font-mono">.env</span> for
                cloud auth and permanent multi-device storage.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
