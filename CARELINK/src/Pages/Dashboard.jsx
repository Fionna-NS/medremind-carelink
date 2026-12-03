import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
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
import {
  Pill,
  Activity,
  FileText,
  Plus,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Trash2,
  Printer,
  ArrowRight,
  X,
} from 'lucide-react';

function getMedicationStatus(med) {
  if (med.taken) return 'Taken';
  if (!med.time || !/^\d{2}:\d{2}$/.test(med.time)) return 'Upcoming';

  const [hours, minutes] = med.time.split(':').map(Number);
  const scheduled = new Date();
  scheduled.setHours(hours, minutes, 0, 0);

  return new Date() > scheduled ? 'Missed' : 'Upcoming';
}

function formatTimeDisplay(timeStr) {
  if (!timeStr) return 'Anytime';
  if (!/^\d{2}:\d{2}$/.test(timeStr)) return timeStr;
  const [hours, minutes] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatTimestamp(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Dashboard() {
  const { currentUser } = useAuth();

  const [medications, setMedications] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [records, setRecords] = useState([]);

  const [medFilter, setMedFilter] = useState('All');
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  // Add Medication modal state
  const [showMedModal, setShowMedModal] = useState(false);
  const [medName, setMedName] = useState('');
  const [medDosage, setMedDosage] = useState('');
  const [medTime, setMedTime] = useState('08:00');
  const [medInstructions, setMedInstructions] = useState('');

  const [statusError, setStatusError] = useState('');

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

  async function handleAddMedication(e) {
    e.preventDefault();
    if (!currentUser?.uid || !medName.trim()) return;
    setStatusError('');

    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'medications'), {
        name: medName.trim(),
        dosage: medDosage.trim() || 'As prescribed',
        time: medTime || '08:00',
        instructions: medInstructions.trim(),
        taken: false,
        createdAt: new Date().toISOString(),
      });
      setMedName('');
      setMedDosage('');
      setMedTime('08:00');
      setMedInstructions('');
      setShowMedModal(false);
    } catch (err) {
      setStatusError(err.message || 'Could not save medication.');
    }
  }

  async function handleToggleTaken(med) {
    if (!currentUser?.uid) return;
    try {
      await updateDoc(doc(db, 'users', currentUser.uid, 'medications', med.id), {
        taken: !med.taken,
      });
    } catch (err) {
      setStatusError(err.message || 'Could not update medication status.');
    }
  }

  async function handleDeleteMedication(medId) {
    if (!currentUser?.uid) return;
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'medications', medId));
    } catch (err) {
      setStatusError(err.message || 'Could not remove medication.');
    }
  }

  const enrichedMeds = medications.map((med) => ({
    ...med,
    status: getMedicationStatus(med),
  }));

  const takenCount = enrichedMeds.filter((m) => m.status === 'Taken').length;
  const upcomingCount = enrichedMeds.filter((m) => m.status === 'Upcoming').length;
  const missedCount = enrichedMeds.filter((m) => m.status === 'Missed').length;

  const filteredMeds =
    medFilter === 'All'
      ? enrichedMeds
      : enrichedMeds.filter((m) => m.status === medFilter);

  const latestVital = vitals[0];

  return (
    <div className="min-h-screen relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-fuchsia-900 via-purple-900 to-indigo-950 text-slate-900">
  <div className="no-print pointer-events-none absolute -top-24 right-10 w-[32rem] h-[32rem] rounded-full bg-fuchsia-500/25 blur-3xl animate-float-slow" />
  <div className="no-print pointer-events-none absolute top-1/3 -left-24 w-96 h-96 rounded-full bg-indigo-500/25 blur-3xl animate-float-slow" />
  <div className="no-print pointer-events-none absolute bottom-0 right-1/4 w-80 h-80 rounded-full bg-cyan-400/15 blur-3xl" />
      <style>{`
        @media print {
          body { background: #ffffff !important; }
          .no-print { display: none !important; }
          .print-backdrop {
            position: static !important;
            background: #ffffff !important;
            padding: 0 !important;
            overflow: visible !important;
          }
          .print-sheet {
            position: static !important;
            box-shadow: none !important;
            max-width: 100% !important;
            max-height: none !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 16px !important;
            border-radius: 0 !important;
            overflow: visible !important;
          }
        }
      `}</style>

      <div className="no-print pointer-events-none absolute -top-28 right-0 w-[30rem] h-[30rem] rounded-full bg-fuchsia-500/20 blur-3xl" />
      <div className="no-print pointer-events-none absolute bottom-0 -left-24 w-96 h-96 rounded-full bg-purple-400/15 blur-2xl" />

      <Navbar />

      <main className="no-print relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {statusError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded">
            {statusError}
          </div>
        )}

        {/* Welcome & Action Bar */}
        <section className="bg-white rounded-md shadow-[0_16px_40px_rgba(0,0,0,0.3)] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-purple-100 text-purple-800">
              CareLink Personal Health Workspace
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
              Hey, {currentUser?.displayName || 'there'}!
            </h1>
            <p className="text-sm font-medium text-slate-600 mt-1">
              Manage your daily prescriptions or jump into your Vitals Log and Medical History pages.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
            <button
              onClick={() => setShowSummaryModal(true)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded bg-purple-100 hover:bg-purple-200 text-purple-950 font-extrabold text-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Clinical Summary
            </button>
            <button
              onClick={() => setShowMedModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded bg-neutral-800 hover:bg-blue-600 active:bg-blue-700 text-white font-extrabold text-sm shadow transition-all active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Medication
            </button>
          </div>
        </section>

        {/* Overview Summary Cards with Links to Dedicated Pages */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white rounded-md shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-purple-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Today&apos;s Doses
              </span>
              <Pill className="w-5 h-5 text-purple-700" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {takenCount} / {enrichedMeds.length} Taken
            </p>
            <p className="text-xs font-semibold text-slate-500 mt-1">
              {upcomingCount} Upcoming • {missedCount} Missed
            </p>
          </div>

          <div className="bg-white rounded-md shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-blue-600 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Latest Vitals
                </span>
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">
                {latestVital ? `${latestVital.bp} mmHg` : '-- / -- mmHg'}
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                {latestVital
                  ? `HR: ${latestVital.heartRate} bpm • Glucose: ${latestVital.glucose}`
                  : 'No readings logged yet'}
              </p>
            </div>
            <Link
              to="/vitals"
              className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-blue-700 hover:text-blue-900 underline"
            >
              Open Vitals Log Page
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-md shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-fuchsia-600 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Medical History Vault
                </span>
                <FileText className="w-5 h-5 text-fuchsia-600" />
              </div>
              <p className="text-2xl font-black text-slate-900 mt-2">
                {records.length} {records.length === 1 ? 'Record' : 'Records'}
              </p>
              <p className="text-xs font-semibold text-slate-500 mt-1">
                Diagnoses, labs, allergies &amp; notes
              </p>
            </div>
            <Link
              to="/medical-history"
              className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-purple-700 hover:text-blue-600 underline"
            >
              Open Medical History Page
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* Full-Width Daily Medication Schedule */}
        <section className="bg-white rounded-md shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900">Daily Medication Schedule</h2>
              <p className="text-xs font-semibold text-slate-500">
                Click any medication to mark it as taken • Automatic Taken, Upcoming, and Missed status
              </p>
            </div>
            <button
              onClick={() => setShowMedModal(true)}
              className="px-3.5 py-2 rounded bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-extrabold cursor-pointer"
            >
              + New Dose
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {['All', 'Upcoming', 'Missed', 'Taken'].map((tab) => (
              <button
                key={tab}
                onClick={() => setMedFilter(tab)}
                className={`px-3 py-1 rounded text-xs font-extrabold transition-colors cursor-pointer ${
                  medFilter === tab
                    ? 'bg-purple-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {filteredMeds.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-purple-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">
                {medications.length === 0
                  ? 'No medications added yet'
                  : `No ${medFilter.toLowerCase()} medications`}
              </p>
              <p className="text-xs font-medium text-slate-500 mt-1">
                Click &ldquo;Add Medication&rdquo; to schedule a prescription.
              </p>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {filteredMeds.map((med) => {
                const badgeStyle =
                  med.status === 'Taken'
                    ? 'bg-emerald-100 text-emerald-800'
                    : med.status === 'Missed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-amber-100 text-amber-800';

                return (
                  <li
                    key={med.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded border border-slate-200 bg-slate-50"
                  >
                    <button
                      onClick={() => handleToggleTaken(med)}
                      className="flex items-start gap-3 text-left cursor-pointer"
                    >
                      {med.status === 'Taken' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : med.status === 'Missed' ? (
                        <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-purple-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p
                            className={`text-sm font-extrabold ${
                              med.taken ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {med.name}
                          </p>
                          <span
                            className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${badgeStyle}`}
                          >
                            {med.status}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5">
                          {med.dosage} •{' '}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 inline" />
                            {formatTimeDisplay(med.time)}
                          </span>
                        </p>
                        {med.instructions && (
                          <p className="text-xs text-slate-600 mt-0.5">{med.instructions}</p>
                        )}
                      </div>
                    </button>

                    <button
                      onClick={() => handleDeleteMedication(med.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                      title="Delete medication"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>

      {/* One-Click Printable Clinical Summary Modal */}
      {showSummaryModal && (
        <div className="print-backdrop fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4 overflow-y-auto">
          <div className="print-sheet bg-white rounded-md max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 shadow-2xl text-slate-900">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-900">
                  MedRemind &amp; CareLink • Hospital Visit Sheet
                </span>
                <h2 className="text-2xl font-black text-slate-900 mt-1.5">
                  Patient Clinical Summary
                </h2>
                <p className="text-xs font-semibold text-slate-600 mt-1">
                  Patient:{' '}
                  <span className="font-bold text-slate-900">
                    {currentUser?.displayName || 'Registered Patient'}
                  </span>{' '}
                  ({currentUser?.email})
                </p>
                <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                  Generated: {new Date().toLocaleString()}
                </p>
              </div>

              <div className="no-print flex items-center gap-2 shrink-0">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-neutral-900 hover:bg-blue-600 text-white text-xs font-extrabold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setShowSummaryModal(false)}
                  className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
                  aria-label="Close summary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="space-y-6 mt-5">
              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-purple-900 mb-2">
                  Active Medications ({enrichedMeds.length})
                </h3>
                {enrichedMeds.length === 0 ? (
                  <p className="text-xs text-slate-500">No active medications recorded.</p>
                ) : (
                  <div className="border border-slate-200 rounded divide-y divide-slate-200">
                    {enrichedMeds.map((med) => (
                      <div key={med.id} className="p-3 flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            {med.name}{' '}
                            <span className="font-semibold text-slate-600">
                              — {med.dosage}
                            </span>
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            Scheduled: {formatTimeDisplay(med.time)}
                            {med.instructions ? ` • ${med.instructions}` : ''}
                          </p>
                        </div>
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-800 shrink-0">
                          {med.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-blue-900 mb-2">
                  Recent Vitals ({vitals.length})
                </h3>
                {vitals.length === 0 ? (
                  <p className="text-xs text-slate-500">No vital sign readings recorded.</p>
                ) : (
                  <div className="border border-slate-200 rounded divide-y divide-slate-200">
                    {vitals.slice(0, 8).map((v) => (
                      <div key={v.id} className="p-3 flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900">
                          BP: {v.bp} mmHg • HR: {v.heartRate} bpm • Glucose: {v.glucose}
                        </p>
                        <span className="text-[11px] text-slate-500">
                          {formatTimestamp(v.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-xs font-black uppercase tracking-wider text-fuchsia-900 mb-2">
                  Medical History &amp; Care Background ({records.length})
                </h3>
                {records.length === 0 ? (
                  <p className="text-xs text-slate-500">No medical history records logged.</p>
                ) : (
                  <div className="border border-slate-200 rounded divide-y divide-slate-200">
                    {records.map((rec) => (
                      <div key={rec.id} className="p-3">
                        <p className="text-[10px] font-black uppercase text-purple-800">
                          {rec.category || 'Clinical Note'}
                        </p>
                        <p className="text-sm font-extrabold text-slate-900">{rec.title}</p>
                        {rec.notes && (
                          <p className="text-xs text-slate-600 mt-0.5">{rec.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Medication Modal */}
      {showMedModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-md max-w-sm w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-black text-slate-900">Add Medication</h3>
              <button onClick={() => setShowMedModal(false)} className="text-slate-500 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddMedication} className="space-y-3">
              <input
                type="text"
                required
                value={medName}
                onChange={(e) => setMedName(e.target.value)}
                placeholder="Medication name (e.g., Metformin)"
                className="w-full border-2 border-slate-300 rounded px-3 py-2 text-sm font-bold focus:outline-none focus:border-blue-600"
              />
              <input
                type="text"
                value={medDosage}
                onChange={(e) => setMedDosage(e.target.value)}
                placeholder="Dosage (e.g., 500mg tablet)"
                className="w-full border-2 border-slate-300 rounded px-3 py-2 text-sm font-bold focus:outline-none focus:border-blue-600"
              />
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Scheduled Time
                </label>
                <input
                  type="time"
                  value={medTime}
                  onChange={(e) => setMedTime(e.target.value)}
                  className="w-full border-2 border-slate-300 rounded px-3 py-2 text-sm font-bold focus:outline-none focus:border-blue-600"
                />
              </div>
              <input
                type="text"
                value={medInstructions}
                onChange={(e) => setMedInstructions(e.target.value)}
                placeholder="Intake instructions (e.g., Take after meals)"
                className="w-full border-2 border-slate-300 rounded px-3 py-2 text-sm font-bold focus:outline-none focus:border-blue-600"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded bg-neutral-800 hover:bg-blue-600 text-white text-sm font-extrabold cursor-pointer"
              >
                Save Medication
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
