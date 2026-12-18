import { useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../Services/firebase';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import {
  Pill,
  Plus,
  CheckCircle2,
  Clock,
  AlertCircle,
  Trash2,
  Printer,
  X,
} from 'lucide-react';

const STATUS_ORDER = ['Upcoming', 'Taken', 'Missed'];

function getStatusBadge(status) {
  if (status === 'Taken') {
    return 'bg-emerald-100 text-emerald-900 border-emerald-200';
  }
  if (status === 'Missed') {
    return 'bg-rose-100 text-rose-800 border-rose-200';
  }
  return 'bg-amber-100 text-amber-900 border-amber-200';
}

function isFirstVisit(user) {
  const created = user?.metadata?.creationTime;
  const lastSignIn = user?.metadata?.lastSignInTime;
  if (!created || !lastSignIn) return false;

  // If account creation and latest sign-in are within 2 minutes, treat as a brand-new user
  return Math.abs(new Date(lastSignIn).getTime() - new Date(created).getTime()) < 120000;
}

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [medications, setMedications] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [records, setRecords] = useState([]);

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('');
  const [statusError, setStatusError] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [sidebarOpen,setSidebarOpen] =useState(false); 

  useEffect(() => {
    if (!currentUser?.uid) return;

    const medsRef = collection(db, 'users', currentUser.uid, 'medications');
    const vitalsRef = collection(db, 'users', currentUser.uid, 'vitals');
    const recordsRef = collection(db, 'users', currentUser.uid, 'medicalHistory');

    const unsubMeds = onSnapshot(
      query(medsRef, orderBy('createdAt', 'desc')),
      (snap) => setMedications(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setStatusError(err.message)
    );

    const unsubVitals = onSnapshot(
      query(vitalsRef, orderBy('createdAt', 'desc')),
      (snap) => setVitals(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setStatusError(err.message)
    );

    const unsubRecords = onSnapshot(
      query(recordsRef, orderBy('createdAt', 'desc')),
      (snap) => setRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setStatusError(err.message)
    );

    return () => {
      unsubMeds();
      unsubVitals();
      unsubRecords();
    };
  }, [currentUser]);

  async function handleAddMed(e) {
    e.preventDefault();
    if (!currentUser?.uid || !name.trim()) return;
    setStatusError('');

    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'medications'), {
        name: name.trim(),
        dosage: dosage.trim() || 'As prescribed',
        time: time.trim() || 'Anytime',
        status: 'Upcoming',
        createdAt: new Date().toISOString(),
      });
      setName('');
      setDosage('');
      setTime('');
    } catch (err) {
      setStatusError(err.message || 'Could not add medication.');
    }
  }

  async function cycleStatus(med) {
    if (!currentUser?.uid) return;
    const currentIdx = STATUS_ORDER.indexOf(med.status || 'Upcoming');
    const nextStatus = STATUS_ORDER[(currentIdx + 1) % STATUS_ORDER.length];

    try {
      await updateDoc(doc(db, 'users', currentUser.uid, 'medications', med.id), {
        status: nextStatus,
      });
    } catch (err) {
      setStatusError(err.message || 'Could not update medication status.');
    }
  }

  async function handleDeleteMed(medId) {
    if (!currentUser?.uid) return;
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'medications', medId));
    } catch (err) {
      setStatusError(err.message || 'Could not remove medication.');
    }
  }

  const takenCount = medications.filter((m) => m.status === 'Taken').length;
  const upcomingCount = medications.filter((m) => (m.status || 'Upcoming') === 'Upcoming').length;
  const missedCount = medications.filter((m) => m.status === 'Missed').length;
  const latestVital = vitals[0];

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-slate-900">
      {/* Forest Green Ambient Glow Orbs */}
      <div className="no-print pointer-events-none absolute -top-28 right-0 w-[34rem] h-[34rem] rounded-full bg-emerald-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute top-1/2 -left-28 w-[28rem] h-[28rem] rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute -bottom-24 right-1/3 w-96 h-96 rounded-full bg-lime-400/10 blur-3xl" />

      <Navbar onOpenSidebar={() => setSidebarOpen(true)} />
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {statusError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-lg">
            {statusError}
          </div>
        )}

        {/* Hero / Welcome Card */}
        <section className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.3)] p-6 border border-white/70 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-100 text-emerald-900">
              Daily Adherence &amp; Care Overview
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              {isFirstVisit(currentUser) ? 'Welcome' : 'Welcome back'},{' '}
              {currentUser?.displayName || currentUser?.email || 'Patient'}
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-1">
              Track daily doses, review recent vitals, and prepare a hospital-ready clinical summary.
            </p>
          </div>

          <button
            onClick={() => setShowSummary(true)}
            className="no-print inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-extrabold uppercase tracking-wider shadow transition-all cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4" />
            Printable Clinical Summary
          </button>
        </section>

        {/* Adherence Summary Row */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-emerald-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Doses Taken
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">{takenCount}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-amber-500">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Upcoming Doses
              </span>
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">{upcomingCount}</p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-rose-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Missed Doses
              </span>
              <AlertCircle className="w-5 h-5 text-rose-600" />
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">{missedCount}</p>
          </div>
        </section>

        {/* Add Medication + Medication Schedule */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <h2 className="text-lg font-black text-slate-900 mb-1">Add Medication</h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              Schedule a daily dose and dosage
            </p>

            <form onSubmit={handleAddMed} className="space-y-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Medication Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Metformin"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Dosage
                </label>
                <input
                  type="text"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="e.g., 500mg"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Scheduled Time
                </label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="e.g., 8:00 AM"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-extrabold shadow transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add to Schedule
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <h2 className="text-lg font-black text-slate-900 mb-1">
              Medication Schedule ({medications.length})
            </h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              Click a status badge to cycle between Upcoming, Taken, and Missed
            </p>

            {medications.length === 0 ? (
              <div className="border-2 border-dashed border-emerald-200 rounded-xl p-8 text-center">
                <Pill className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No medications scheduled yet</p>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  Add your daily prescriptions using the form on the left.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {medications.map((med) => {
                  const status = med.status || 'Upcoming';
                  return (
                    <li
                      key={med.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/50"
                    >
                      <div>
                        <p className="text-sm font-extrabold text-slate-900">
                          {med.name}{' '}
                          <span className="font-semibold text-slate-600">
                            • {med.dosage || 'As prescribed'} • {med.time || 'Anytime'}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => cycleStatus(med)}
                          className={`px-3 py-1 rounded-full text-xs font-extrabold border transition-colors cursor-pointer ${getStatusBadge(status)}`}
                          title="Click to cycle status"
                        >
                          {status}
                        </button>
                        <button
                          onClick={() => handleDeleteMed(med.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                          title="Delete medication"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </main>

      {/* Printable Clinical Summary Modal */}
      {showSummary && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h2 className="text-xl font-black text-slate-900">
                  CareLink Clinical Summary
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Patient: {currentUser?.displayName || currentUser?.email}
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  onClick={() => setShowSummary(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close summary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2">
                Active Medications ({medications.length})
              </h3>
              {medications.length === 0 ? (
                <p className="text-xs text-slate-500">No medications recorded.</p>
              ) : (
                <ul className="space-y-1 text-xs font-bold text-slate-800">
                  {medications.map((m) => (
                    <li key={m.id}>
                      • {m.name} ({m.dosage}) — {m.time} [{m.status || 'Upcoming'}]
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2">
                Latest Vitals
              </h3>
              {latestVital ? (
                <p className="text-xs font-bold text-slate-800">
                  BP: {latestVital.bp} mmHg • HR: {latestVital.heartRate} bpm • Glucose:{' '}
                  {latestVital.glucose}
                </p>
              ) : (
                <p className="text-xs text-slate-500">No vitals recorded yet.</p>
              )}
            </div>

            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2">
                Medical History Vault ({records.length})
              </h3>
              {records.length === 0 ? (
                <p className="text-xs text-slate-500">No clinical records saved.</p>
              ) : (
                <ul className="space-y-1 text-xs font-bold text-slate-800">
                  {records.map((r) => (
                    <li key={r.id}>
                      • [{r.category}] {r.title}
                      {r.notes ? ` — ${r.notes}` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}