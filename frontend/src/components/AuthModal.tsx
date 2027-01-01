import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, KeyRound, Loader2, Lock, Mail, User as UserIcon, X } from 'lucide-react';
import { AuthUser, UserRole } from '../types';

export type AuthModalMode = 'login' | 'register' | 'upgrade';

interface AuthModalProps {
  open: boolean;
  mode: AuthModalMode;
  token: string | null;
  currentUser: AuthUser | null;
  onModeChange: (mode: AuthModalMode) => void;
  onClose: () => void;
  onAuthenticated: (token: string, user: AuthUser, upgraded?: boolean) => void;
}

export function AuthModal({
  open,
  mode,
  token,
  currentUser,
  onModeChange,
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<UserRole>('normal');
  const [premiumKey, setPremiumKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resetError = () => setError(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || 'Login failed.');
        setPassword('');
        onAuthenticated(data.token, data.user);
      } else if (mode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            full_name: fullName.trim(),
            email: email.trim(),
            password,
            account_type: accountType,
            premium_key: accountType === 'premium' ? premiumKey.trim() : null,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || 'Registration failed.');
        setPassword('');
        setPremiumKey('');
        onAuthenticated(data.token, data.user);
      } else {
        const isAlreadyPremium = currentUser?.role === 'premium';
        const endpoint = isAlreadyPremium ? '/api/premium/reset' : '/api/auth/upgrade';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ premium_key: premiumKey.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.detail || (isAlreadyPremium ? 'Quota refresh failed.' : 'Upgrade failed.'));
        setPremiumKey('');
        onAuthenticated(data.token || token || '', data.user, true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="studio-panel relative w-full max-w-md p-6"
            style={{ borderColor: mode === 'upgrade' ? 'rgba(251, 191, 36, 0.55)' : 'var(--border-strong)' }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute top-4 right-4 rounded-md p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {mode !== 'upgrade' ? (
              <>
                <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl border p-1" style={{ borderColor: 'var(--border-hairline)', background: 'var(--bg-subtle)' }}>
                  <button
                    type="button"
                    onClick={() => { resetError(); onModeChange('login'); }}
                    className="rounded-lg py-2 font-mono text-xs font-bold cursor-pointer"
                    style={{
                      background: mode === 'login' ? 'var(--accent-primary)' : 'transparent',
                      color: mode === 'login' ? 'var(--accent-ink)' : 'var(--text-secondary)',
                    }}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    onClick={() => { resetError(); onModeChange('register'); }}
                    className="rounded-lg py-2 font-mono text-xs font-bold cursor-pointer"
                    style={{
                      background: mode === 'register' ? 'var(--accent-primary)' : 'transparent',
                      color: mode === 'register' ? 'var(--accent-ink)' : 'var(--text-secondary)',
                    }}
                  >
                    Create Account
                  </button>
                </div>

                <h3 className="font-display text-xl font-bold">
                  {mode === 'login' ? 'Sign in to ROAST//LAB' : 'Create your account'}
                </h3>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {mode === 'login'
                    ? 'Guests can use Level 1 only. Sign in to unlock Levels 2–3 (Normal) or Level 4 with 50 uses (Premium).'
                    : 'Choose Normal (free, Levels 1–3) or Premium (50 Level 4 cinematic rebuilds).'}
                </p>
              </>
            ) : (
              <>
                <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase" style={{ borderColor: 'rgba(251, 191, 36, 0.5)', color: '#fbbf24', background: 'rgba(251, 191, 36, 0.12)' }}>
                  <Crown className="h-3 w-3" /> {currentUser?.role === 'premium' ? 'Refresh Quota' : 'Upgrade Account'}
                </div>
                <h3 className="font-display text-xl font-bold">
                  {currentUser?.role === 'premium' ? 'Refresh Premium Uses' : 'Upgrade to Premium'}
                </h3>
                <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {currentUser?.role === 'premium' ? (
                    <>
                      Signed in as <strong>{currentUser.email}</strong> ({currentUser.premium_uses_left}/{currentUser.premium_uses_total} left). Enter a Premium Key to reset your Level 4 count back to <strong>50/50 uses</strong>.
                    </>
                  ) : (
                    <>
                      Signed in as <strong>{currentUser?.email}</strong>. Enter your Premium Key to upgrade this account and unlock <strong>50 Level 4 uses</strong>.
                    </>
                  )}
                </p>
              </>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              {mode === 'register' && (
                <>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                      Account Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => { setAccountType('normal'); resetError(); }}
                        className="rounded-lg border px-3 py-2 text-left cursor-pointer"
                        style={{
                          borderColor: accountType === 'normal' ? 'var(--accent-primary)' : 'var(--border-hairline)',
                          background: accountType === 'normal' ? 'var(--accent-glow)' : 'var(--bg-subtle)',
                        }}
                      >
                        <div className="font-mono text-[11px] font-bold">Normal User</div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Free · Levels 1–3</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => { setAccountType('premium'); resetError(); }}
                        className="rounded-lg border px-3 py-2 text-left cursor-pointer"
                        style={{
                          borderColor: accountType === 'premium' ? '#fbbf24' : 'var(--border-hairline)',
                          background: accountType === 'premium' ? 'rgba(251, 191, 36, 0.14)' : 'var(--bg-subtle)',
                        }}
                      >
                        <div className="flex items-center gap-1 font-mono text-[11px] font-bold" style={{ color: '#fbbf24' }}>
                          <Crown className="h-3 w-3" /> Premium
                        </div>
                        <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>50 Level 4 uses</div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                      Full Name
                    </label>
                    <div className="relative">
                      <UserIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-60" />
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-lg border bg-black/40 py-2.5 pr-3 pl-9 text-xs outline-none focus:border-white/40"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                    </div>
                  </div>
                </>
              )}

              {mode !== 'upgrade' && (
                <>
                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-60" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border bg-black/40 py-2.5 pr-3 pl-9 text-xs outline-none focus:border-white/40"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block font-mono text-[10px] uppercase" style={{ color: 'var(--text-muted)' }}>
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 opacity-60" />
                      <input
                        type="password"
                        required
                        minLength={mode === 'register' ? 6 : 1}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full rounded-lg border bg-black/40 py-2.5 pr-3 pl-9 text-xs outline-none focus:border-white/40"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                      />
                    </div>
                  </div>
                </>
              )}

              {(mode === 'upgrade' || (mode === 'register' && accountType === 'premium')) && (
                <div>
                  <label className="mb-1 block font-mono text-[10px] uppercase" style={{ color: '#fbbf24' }}>
                    Premium Key
                  </label>
                  <div className="relative">
                    <KeyRound className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" style={{ color: '#fbbf24' }} />
                    <input
                      type="password"
                      required
                      value={premiumKey}
                      onChange={(e) => setPremiumKey(e.target.value)}
                      placeholder="Enter your Premium Key"
                      className="w-full rounded-lg border bg-black/40 py-2.5 pr-3 pl-9 font-mono text-xs outline-none focus:border-amber-400"
                      style={{ borderColor: 'rgba(251, 191, 36, 0.5)', color: 'var(--text-primary)' }}
                    />
                  </div>
                </div>
              )}

              {error && <p className="font-mono text-[11px] text-rose-400">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 font-mono text-xs font-bold cursor-pointer disabled:opacity-60"
                style={{
                  background:
                    mode === 'upgrade' || (mode === 'register' && accountType === 'premium')
                      ? 'linear-gradient(100deg, #fbbf24, #f59e0b)'
                      : 'var(--accent-primary)',
                  color: mode === 'upgrade' || (mode === 'register' && accountType === 'premium') ? '#09090b' : 'var(--accent-ink)',
                }}
              >
                {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {mode === 'login'
                  ? 'Sign In'
                  : mode === 'register'
                  ? 'Create Account'
                  : currentUser?.role === 'premium'
                  ? 'Refresh to 50/50 Uses'
                  : 'Upgrade to Premium'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
