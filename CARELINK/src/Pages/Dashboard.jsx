import { useAuth } from '../context/AuthContext';
import { Pill, Activity, FileText, LogOut, Plus, CheckCircle2 } from 'lucide-react';

export default function Dashboard() {
  const { currentUser, logout } = useAuth();

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-900 via-violet-800 to-indigo-950 text-slate-900">
      <div className="pointer-events-none absolute -top-28 right-0 w-[30rem] h-[30rem] rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 -left-24 w-96 h-96 rounded-full bg-purple-400/15 blur-2xl" />

      <header className="relative z-10 border-b border-white/15 bg-black/20 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <span className="text-2xl font-black tracking-tight text-white drop-shadow">
            MedRemind!
          </span>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded bg-white/15 text-purple-100">
              {currentUser?.displayName || currentUser?.email}
            </span>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-neutral-900 hover:bg-blue-600 active:bg-blue-700 text-white text-xs font-extrabold uppercase tracking-wide transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Log Out
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="bg-white rounded-md shadow-[0_16px_40px_rgba(0,0,0,0.3)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-purple-100 text-purple-800">
              CareLink Dashboard
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Hey, {currentUser?.displayName || 'there'}!
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-1">
              Stay on top of your daily doses, vital signs, and medical history.
            </p>
          </div>

          <button className="self-start sm:self-center inline-flex items-center gap-2 px-5 py-3 rounded bg-neutral-800 hover:bg-blue-600 active:bg-blue-700 text-white font-extrabold text-sm shadow transition-all active:scale-[0.98] cursor-pointer">
            <Plus className="w-4 h-4" />
            Add Medication
          </button>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white rounded-md shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-purple-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Today&apos;s Doses
              </span>
              <Pill className="w-5 h-5 text-purple-700" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">0 / 0 Taken</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">Schedule ready</p>
          </div>

          <div className="bg-white rounded-md shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-blue-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Latest Vitals
              </span>
              <Activity className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">-- / -- mmHg</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">No readings logged yet</p>
          </div>

          <div className="bg-white rounded-md shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-fuchsia-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Medical History
              </span>
              <FileText className="w-5 h-5 text-fuchsia-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">0 Records</p>
            <p className="text-xs font-semibold text-slate-500 mt-1">Care continuity vault</p>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white rounded-md shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6">
            <h2 className="text-lg font-black text-slate-900">Daily Medication Schedule</h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              Upcoming, taken, and missed doses for today
            </p>

            <div className="border-2 border-dashed border-slate-200 rounded p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">No medications added yet</p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Add a medication to start tracking your daily schedule.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-md shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-lg font-black text-slate-900">Quick Vitals Log</h2>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                Record blood pressure, heart rate, or temperature in seconds.
              </p>
            </div>

            <button className="mt-6 w-full py-2.5 px-4 rounded bg-neutral-800 hover:bg-blue-600 active:bg-blue-700 text-white text-sm font-extrabold transition-colors cursor-pointer">
              Log Vital Reading
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}