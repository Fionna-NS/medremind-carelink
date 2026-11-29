import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signup(email, password, name);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to create an account.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-800 via-violet-700 to-indigo-900 flex flex-col items-center justify-center px-4 py-10">
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-fuchsia-500/25 blur-2xl" />
      <div className="pointer-events-none absolute top-1/3 -right-28 w-[28rem] h-[28rem] rounded-full bg-purple-400/20 blur-3xl" />

      <div className="relative z-10 text-center mb-6">
        <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.35)]">
          MedRemind!
        </h1>
        <p className="text-purple-100 text-xs font-extrabold uppercase tracking-widest mt-1">
          Create Your CareLink Account
        </p>
      </div>

      <div className="relative z-10 w-full max-w-sm bg-white rounded-md shadow-[0_20px_50px_rgba(0,0,0,0.35)] p-6">
        {error && (
          <div className="mb-4 p-2.5 rounded bg-red-50 text-red-700 text-xs font-bold text-center border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="text-center">
            <label className="block text-sm font-extrabold text-slate-800 mb-1.5">
              Sign Up
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              className="w-full text-center font-bold text-slate-800 placeholder:font-semibold placeholder:text-slate-400 border-2 border-slate-300 rounded px-3 py-2.5 transition-all duration-150 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email"
              className="w-full text-center font-bold text-slate-800 placeholder:font-semibold placeholder:text-slate-400 border-2 border-slate-300 rounded px-3 py-2.5 transition-all duration-150 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <div>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create password (6+ chars)"
              className="w-full text-center font-bold text-slate-800 placeholder:font-semibold placeholder:text-slate-400 border-2 border-slate-300 rounded px-3 py-2.5 transition-all duration-150 focus:outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded bg-neutral-800 hover:bg-blue-600 active:bg-blue-700 focus:bg-blue-600 text-white font-extrabold text-base tracking-wide shadow transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-4 text-center text-xs font-semibold text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-purple-700 hover:text-blue-600 font-bold underline transition-colors"
          >
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}