import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CareLinkSymbol from '../components/CareLinkSymbol';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      navigate('/dashboard');
    } catch (err) {
      const code = err?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setError('Invalid email or password. Please check your credentials and try again.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please wait a moment and try again.');
      } else {
        setError(err.message || 'Failed to sign in.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center px-4 py-10 bg-gradient-to-br from-purple-950 via-violet-900 to-indigo-950 text-slate-900">
      {/* Soft, eye-pleasing ambient glow orbs */}
      <div className="no-print pointer-events-none absolute -top-28 right-0 w-[34rem] h-[34rem] rounded-full bg-fuchsia-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute top-1/2 -left-28 w-[28rem] h-[28rem] rounded-full bg-indigo-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute -bottom-24 right-1/3 w-96 h-96 rounded-full bg-purple-400/15 blur-3xl" />
      {/* Ambient glowing orbs */}
      <div className="pointer-events-none absolute -top-24 right-10 w-[30rem] h-[30rem] rounded-full bg-fuchsia-500/25 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute bottom-0 -left-24 w-96 h-96 rounded-full bg-indigo-500/25 blur-3xl animate-float-slow" />

      <div className="relative z-10 w-full max-w-md">
        {/* Animated Logo Symbol on Top of MedRemind! */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-3 scale-125">
            <CareLinkSymbol />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.5)]">
            MedRemind!
          </h1>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-fuchsia-200 mt-1.5 drop-shadow">
            CareLink Health Hub
          </p>
        </div>

        {/* Floating Sign In Card */}
        <div className="bg-white rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-7 sm:p-8 border border-white/70">
          <h2 className="text-xl font-black text-center text-slate-900 mb-5">
            Sign In
          </h2>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs font-bold text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
                className="w-full border-2 border-slate-300 rounded-lg px-4 py-3 text-sm font-bold text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-purple-700 transition-colors"
              />
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full border-2 border-slate-300 rounded-lg px-4 py-3 pr-11 text-sm font-bold text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-purple-700 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 hover:text-purple-800 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-neutral-900 hover:bg-purple-800 disabled:opacity-60 text-white font-extrabold text-sm tracking-wide shadow-lg transition-all active:scale-[0.99] cursor-pointer"
            >
              {submitting ? 'Signing In...' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-xs font-semibold text-slate-700 mt-5">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-extrabold text-purple-800 hover:text-fuchsia-700 underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
