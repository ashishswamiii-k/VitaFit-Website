import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useApp } from '../../context/AppContext';

export function LoginPage() {
  const { refreshSession, notify } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ user: { role: string } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      await refreshSession();
      notify('Signed in successfully.', 'success');
      navigate(res.user.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Login failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 space-y-6">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">ACCOUNT ACCESS</span>
        <h1 className="font-serif-editorial text-4xl font-semibold">Sign In to VitaFit</h1>
        <p className="text-xs text-[var(--vf-muted)]">
          Access your wishlist, orders, addresses, and feedback history.
        </p>
      </div>

      <form onSubmit={handleLogin} className="vf-card p-6 sm:p-8 space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium mb-1">Email Address</label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label htmlFor="login-password" className="block text-sm font-medium mb-1">Password</label>
          <div className="relative">
            <input
              id="login-password"
              type={showPwd ? 'text' : 'password'}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 pr-11 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPwd((s) => !s)}
              aria-pressed={showPwd}
              aria-label={showPwd ? 'Hide password' : 'Show password'}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[var(--vf-muted)]"
            >
              {showPwd ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold hover:bg-[#0F261A] transition"
        >
          {submitting ? 'Signing in...' : 'Sign In'}
        </button>

        <div className="flex items-center justify-between text-xs pt-2">
          <Link to="/recover-password" className="text-[#B99A56] hover:underline">
            Reset with Recovery Code
          </Link>
          <Link to="/register" className="font-semibold hover:underline">
            Create Account
          </Link>
        </div>
      </form>

      {/* Demo Credentials Helper */}
      <div className="vf-card p-4 text-xs space-y-2 border-dashed border-[#B99A56]">
        <div className="flex items-center gap-1.5 font-bold text-[#12382A] dark:text-[#B99A56]">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          Demonstration Access Credentials
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setEmail('demo-customer@vitafit.local');
              setPassword('CustomerDemo!2026');
            }}
            className="text-left rounded-xl border border-[var(--vf-border)] p-2.5 hover:border-[#B99A56]"
          >
            <div className="font-semibold">Fill Demo Customer</div>
            <div className="text-[11px] text-[var(--vf-muted)]">demo-customer@vitafit.local</div>
          </button>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@vitafit.local');
              setPassword('VitaFitAdmin!2026');
            }}
            className="text-left rounded-xl border border-[var(--vf-border)] p-2.5 hover:border-[#B99A56]"
          >
            <div className="font-semibold">Fill Founder Admin</div>
            <div className="text-[11px] text-[var(--vf-muted)]">admin@vitafit.local</div>
          </button>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { refreshSession, notify } = useApp();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [recoveryCode, setRecoveryCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiRequest<{ recoveryCode: string }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, phone, password }),
      });
      await refreshSession();
      setRecoveryCode(res.recoveryCode);
      notify('Account created locally!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Registration failed.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 space-y-6">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">JOIN VITAFIT</span>
        <h1 className="font-serif-editorial text-4xl font-semibold">Create Your Account</h1>
      </div>

      {recoveryCode ? (
        <div className="vf-card p-6 space-y-4 text-center">
          <KeyRound className="w-10 h-10 text-[#B99A56] mx-auto" aria-hidden="true" />
          <h2 className="font-serif-editorial text-2xl font-semibold">Save Your Recovery Code</h2>
          <p className="text-xs text-[var(--vf-muted)]">
            Keep this personal recovery code safe in case you need to reset your password later:
          </p>
          <div className="rounded-xl bg-[#0F261A] text-[#B99A56] font-mono text-lg font-bold py-3 tracking-widest">
            {recoveryCode}
          </div>
          <button
            type="button"
            onClick={() => navigate('/account')}
            className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold"
          >
            Continue to Account Dashboard
          </button>
        </div>
      ) : (
        <form onSubmit={handleRegister} className="vf-card p-6 sm:p-8 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium mb-1">Full Name *</label>
            <input
              id="reg-name"
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium mb-1">Email Address *</label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-phone" className="block text-sm font-medium mb-1">Phone (optional)</label>
            <input
              id="reg-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="reg-pwd" className="block text-sm font-medium mb-1">Password (8+ characters) *</label>
            <input
              id="reg-pwd"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold hover:bg-[#0F261A]"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
          <p className="text-center text-xs text-[var(--vf-muted)]">
            Already registered? <Link to="/login" className="text-[#B99A56] font-semibold underline">Sign In</Link>
          </p>
        </form>
      )}
    </div>
  );
}

export function RecoverPasswordPage() {
  const { notify } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [nextCode, setNextCode] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ nextRecoveryCode: string }>('/auth/recover-password', {
        method: 'POST',
        body: JSON.stringify({ email, recoveryCode, newPassword }),
      });
      setNextCode(res.nextRecoveryCode);
      notify('Password updated locally!', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Recovery failed.', 'error');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14 space-y-6">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-[0.24em] text-[#82977B]">ACCOUNT RECOVERY</span>
        <h1 className="font-serif-editorial text-4xl font-semibold">Reset Password</h1>
        <p className="text-xs text-[var(--vf-muted)]">
          Enter your email and personal recovery code to set a new password.
        </p>
      </div>

      {nextCode ? (
        <div className="vf-card p-6 text-center space-y-4">
          <h2 className="font-serif-editorial text-2xl font-semibold">Password Updated</h2>
          <p className="text-xs text-[var(--vf-muted)]">Save your rotated recovery code:</p>
          <div className="rounded-xl bg-[#0F261A] text-[#B99A56] font-mono text-lg font-bold py-3">{nextCode}</div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold"
          >
            Go to Sign In
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="vf-card p-6 space-y-4">
          <div>
            <label htmlFor="rec-email" className="block text-sm font-medium mb-1">Email</label>
            <input
              id="rec-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rec-code" className="block text-sm font-medium mb-1">Recovery Code</label>
            <input
              id="rec-code"
              type="text"
              required
              placeholder="VF-XXXX-XXXX"
              value={recoveryCode}
              onChange={(e) => setRecoveryCode(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div>
            <label htmlFor="rec-new-pwd" className="block text-sm font-medium mb-1">New Password (8+ chars)</label>
            <input
              id="rec-new-pwd"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-[var(--vf-border)] bg-[var(--vf-ivory-elevated)] px-3.5 py-2.5 text-sm"
            />
          </div>
          <button type="submit" className="w-full rounded-full bg-[#12382A] text-[#F7F4EB] py-3 text-sm font-semibold">
            Reset Password
          </button>
        </form>
      )}
    </div>
  );
}
