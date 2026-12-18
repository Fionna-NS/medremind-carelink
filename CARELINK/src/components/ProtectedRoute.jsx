import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CareLinkSymbol from './CareLinkSymbol';

export default function ProtectedRoute({ children }) {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen w-full relative overflow-hidden flex flex-col items-center justify-center px-4 bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-white">
        <div className="pointer-events-none absolute -top-28 right-0 w-[34rem] h-[34rem] rounded-full bg-emerald-500/20 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute top-1/2 -left-28 w-[28rem] h-[28rem] rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />

        <div className="relative z-10 flex flex-col items-center text-center gap-3">
          <div className="scale-125">
            <CareLinkSymbol />
          </div>
          <p className="text-sm font-extrabold uppercase tracking-[0.2em] text-emerald-200 mt-2">
            Loading Workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}