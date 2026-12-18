import { useEffect, useState } from 'react';
import {
  collection,
  addDoc,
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
import { Activity, Heart, Droplets, Plus, Trash2 } from 'lucide-react';

function formatTimestamp(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Vitals() {
  const { currentUser } = useAuth();
  const [vitals, setVitals] = useState([]);
  const [bp, setBp] = useState('');
  const [heartRate, setHeartRate] = useState('');
  const [glucose, setGlucose] = useState('');
  const [statusError, setStatusError] = useState('');
  const [sidebarOpen,setSidebarOpen] =useState(false); 
  const [oxygenSaturation, setOxygenSaturation] = useState('');
  const [temperature, setTemperature] = useState('');


  useEffect(() => {
    if (!currentUser?.uid) return;
    const vitalsRef = collection(db, 'users', currentUser.uid, 'vitals');

    const unsub = onSnapshot(
      query(vitalsRef, orderBy('createdAt', 'desc')),
      (snap) => setVitals(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setStatusError(err.message)
    );

    return () => unsub();
  }, [currentUser]);

  async function handleAddVital(e) {
    e.preventDefault();
    if (!currentUser?.uid || !bp.trim()) return;
    setStatusError('');

    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'vitals'), {
        bp: bp.trim(),
        heartRate: heartRate.trim() || '--',
        glucose: glucose.trim() || '--',
        oxygenSaturation: oxygenSaturation.trim() || '--',
        temperature: temperature.trim() || '--',
        createdAt: new Date().toISOString(),
      });
      setBp('');
      setHeartRate('');
      setGlucose('');
      setOxygenSaturation('');
      setTemperature('');
    } catch (err) {
      setStatusError(err.message || 'Could not save vital reading.');
    }
  }

  async function handleDeleteVital(vitalId) {
    if (!currentUser?.uid) return;
    try {
      await deleteDoc(doc(db, 'users', currentUser.uid, 'vitals', vitalId));
    } catch (err) {
      setStatusError(err.message || 'Could not remove vital reading.');
    }
  }

  const latest = vitals[0];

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

        {/* Header Card */}
        <section className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.3)] p-6 border border-white/70">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-100 text-emerald-900">
            Vitals Log &amp; Historical Trend Tracker
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            Vital Signs Monitor
          </h1>
          <p className="text-sm font-medium text-slate-600 mt-1">
            Record Blood Pressure, Heart Rate, and Blood Glucose with exact timestamps for check-ups.
          </p>
        </section>

        {/* Latest Metrics Summary */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-emerald-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Latest Blood Pressure
              </span>
              <Activity className="w-5 h-5 text-emerald-700" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {latest ? `${latest.bp} mmHg` : '-- / -- mmHg'}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-rose-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Latest Heart Rate
              </span>
              <Heart className="w-5 h-5 text-rose-600" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {latest ? `${latest.heartRate} bpm` : '-- bpm'}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-teal-700">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Latest Blood Glucose
              </span>
              <Droplets className="w-5 h-5 text-teal-700" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {latest ? latest.glucose : '--'}
            </p>
          </div>
          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-sky-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Latest SpO2
              </span>
              <Activity className="w-5 h-5 text-sky-700" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {latest?.oxygenSaturation && latest.oxygenSaturation !== '--'
                ? `${latest.oxygenSaturation} %`
                : '-- %'}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-amber-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Latest Temperature
              </span>
              <Activity className="w-5 h-5 text-amber-700" />
            </div>
            <p className="text-2xl font-black text-slate-900 mt-2">
              {latest?.temperature && latest.temperature !== '--'
                ? `${latest.temperature} °C`
                : '-- °C'}
            </p>
          </div>
        </section>

        {/* Form + Chronological History */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <h2 className="text-lg font-black text-slate-900 mb-1">Log New Reading</h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              Enter your current readings below
            </p>

            <form onSubmit={handleAddVital} className="space-y-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Blood Pressure (mmHg) *
                </label>
                <input
                  type="text"
                  required
                  value={bp}
                  onChange={(e) => setBp(e.target.value)}
                  placeholder="e.g., 120/80"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Heart Rate (bpm)
                </label>
                <input
                  type="text"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  placeholder="e.g., 72"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Blood Glucose
                </label>
                <input
                  type="text"
                  value={glucose}
                  onChange={(e) => setGlucose(e.target.value)}
                  placeholder="e.g., 5.4 mmol/L or 98 mg/dL"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Oxygen Saturation (%)
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={oxygenSaturation}
                  onChange={(e) => setOxygenSaturation(e.target.value)}
                  placeholder="e.g., 98"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Body Temperature (°C)
                </label>
                <input
                  type="number"
                  min="30"
                  max="45"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => setTemperature(e.target.value)}
                  placeholder="e.g., 36.7"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>
       
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-extrabold shadow transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Save Vital Reading
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <h2 className="text-lg font-black text-slate-900 mb-1">
              Chronological Vitals Feed ({vitals.length})
            </h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              All saved readings ordered from newest to oldest
            </p>

            {vitals.length === 0 ? (
              <div className="border-2 border-dashed border-emerald-200 rounded-xl p-8 text-center">
                <Activity className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No vital readings logged yet</p>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  Use the form on the left to record your first blood pressure, heart rate, or glucose entry.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {vitals.map((v) => (
                  <li
                    key={v.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/60"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">
                        BP: {v.bp} mmHg{' '}
                        <span className="font-semibold text-slate-600">
                          • HR: {v.heartRate} bpm • Glucose: {v.glucose} • SpO2:{' '}
                          {v.oxygenSaturation || '--'}% • Temp:{' '}
                          {v.temperature || '--'}°C
                        </span>
                      </p>
                      <p className="text-xs font-medium text-slate-500 mt-0.5">
                        Recorded: {formatTimestamp(v.createdAt)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteVital(v.id)}
                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                      title="Delete vital reading"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}