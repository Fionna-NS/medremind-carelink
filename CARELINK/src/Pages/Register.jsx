import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CareLinkSymbol from '../components/CareLinkSymbol';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export default function Register() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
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
      await signup(email.trim(), password, fullName);
      navigate('/dashboard');
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Try signing in instead.');
      } else if (code === 'auth/weak-password') {
        setError('Password should be at least 6 characters long.');
      } else {
        setError(err.message || 'Failed to create account.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex items-center justify-center px-4 py-10 bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-slate-900">
      {/* Forest Green Ambient Glow Orbs */}
      <div className="pointer-events-none absolute -top-28 right-0 w-[34rem] h-[34rem] rounded-full bg-emerald-500/20 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute top-1/2 -left-28 w-[28rem] h-[28rem] rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-24 right-1/3 w-96 h-96 rounded-full bg-lime-400/10 blur-3xl" />

      <div className="relative z-10 w-full max-w-md">
        {/* Animated Logo Symbol on Top of MedRemind! */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-3 scale-125">
            <CareLinkSymbol />
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)]">
            MedRemind!
          </h1>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-emerald-200 mt-1.5 drop-shadow">
            CareLink Health Hub
          </p>
        </div>

        {/* Floating White Card */}
        <div className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.4)] p-7 sm:p-8 border border-white/70">
          <h2 className="text-xl font-black text-center text-slate-900 mb-5">
            Create Account
          </h2>

          {error && (
            <div className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3 text-xs font-bold text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full name"
              className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700 transition-colors"
            />

            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700 transition-colors"
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create password (min 6 chars)"
                className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 pr-11 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-emerald-700 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-emerald-800 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 disabled:opacity-60 text-white font-extrabold text-sm tracking-wide shadow-lg transition-all duration-200 active:scale-[0.99] cursor-pointer"
            >
              {submitting ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <p className="text-center text-xs font-semibold text-slate-600 mt-5">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-extrabold text-emerald-800 hover:text-teal-700 underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
