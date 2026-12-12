import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../Services/firebase';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import {
  CalendarDays,
  Pill,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getDoseTimes(med) {
  const raw = med.times ?? med.time ?? med.scheduleTime;
  if (Array.isArray(raw)) {
    return raw.map((t) => String(t).trim()).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim()) {
    return raw
      .split(/[,;&]+/)
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return ['Anytime'];
}

function getMedsForDate(medications, dateKey) {
  return medications.filter((med) => {
    if (med.date === dateKey || med.startDate === dateKey) return true;
    return !med.date && !med.startDate;
  });
}

export default function DoseCalendar() {
  const { currentUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [medications, setMedications] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));

  useEffect(() => {
    if (!currentUser?.uid) return;
    const medsRef = collection(db, 'users', currentUser.uid, 'medications');
    const unsub = onSnapshot(medsRef, (snap) => {
      setMedications(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, [currentUser]);

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayIndex; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [currentMonth]);

  const monthLabel = currentMonth.toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  });

  const scheduledMeds = useMemo(
    () => getMedsForDate(medications, selectedDate),
    [medications, selectedDate]
  );

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-slate-900">
      <div className="no-print pointer-events-none absolute -top-28 right-0 w-[34rem] h-[34rem] rounded-full bg-emerald-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute top-1/2 -left-28 w-[28rem] h-[28rem] rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />

      <Navbar onOpenSidebar={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.3)] p-6 border border-white/70">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-100 text-emerald-900">
            Sidebar View • Medication Schedule
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2 flex items-center gap-2.5">
            <CalendarDays className="w-7 h-7 text-emerald-700" />
            Dose Calendar
          </h1>
          <p className="text-sm font-medium text-slate-600 mt-1">
            View drugs and scheduled dose times across the month, or click any date for full details.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Calendar Grid with Drug + Time Preview */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-slate-900">{monthLabel}</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                    )
                  }
                  className="p-2 rounded-lg border border-slate-200 hover:bg-emerald-50 cursor-pointer"
                  title="Previous month"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                    )
                  }
                  className="p-2 rounded-lg border border-slate-200 hover:bg-emerald-50 cursor-pointer"
                  title="Next month"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-extrabold uppercase text-slate-500 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {daysInMonth.map((dateObj, idx) => {
                if (!dateObj) {
                  return <div key={`empty-${idx}`} className="min-h-20" />;
                }
                const key = toDateKey(dateObj);
                const isSelected = key === selectedDate;
                const dayMeds = getMedsForDate(medications, key);

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(key)}
                    className={`min-h-20 p-1.5 rounded-xl text-left flex flex-col justify-between transition cursor-pointer border ${
                      isSelected
                        ? 'bg-emerald-800 text-white border-emerald-900 shadow'
                        : 'bg-emerald-50/60 text-slate-800 border-emerald-100 hover:bg-emerald-100/80'
                    }`}
                  >
                    <span className="text-xs font-black">{dateObj.getDate()}</span>

                    <div className="space-y-1 mt-1 overflow-hidden">
                      {dayMeds.slice(0, 2).map((med) => {
                        const medName = med.name || med.medicationName || 'Drug';
                        const timesLabel = getDoseTimes(med).join(', ');
                        return (
                          <div
                            key={med.id}
                            className={`text-[10px] leading-tight font-bold px-1.5 py-0.5 rounded truncate ${
                              isSelected
                                ? 'bg-white/15 text-emerald-50'
                                : 'bg-white text-emerald-950 border border-emerald-200/80'
                            }`}
                            title={`${medName} — ${timesLabel}`}
                          >
                            {timesLabel} • {medName}
                          </div>
                        );
                      })}
                      {dayMeds.length > 2 && (
                        <span
                          className={`block text-[10px] font-extrabold px-1 ${
                            isSelected ? 'text-emerald-200' : 'text-emerald-700'
                          }`}
                        >
                          +{dayMeds.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Full Drug & Time List for Selected Date */}
          <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <h2 className="text-lg font-black text-slate-900">Drugs &amp; Dose Times</h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              Selected Date: {selectedDate}
            </p>

            {scheduledMeds.length === 0 ? (
              <div className="border-2 border-dashed border-emerald-200 rounded-xl p-6 text-center">
                <Pill className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No drugs listed for this date</p>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  Medications added on the Dashboard will appear here with their dose times.
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {scheduledMeds.map((med) => {
                  const times = getDoseTimes(med);
                  return (
                    <li
                      key={med.id}
                      className="p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/70 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                          <Pill className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span>{med.name || med.medicationName || 'Medication'}</span>
                        </p>
                        {med.status && (
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-white border border-emerald-200 text-emerald-900">
                            {med.status}
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-slate-600">
                        Dosage: {med.dosage || med.dose || 'As prescribed'}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                        {times.map((t, i) => (
                          <span
                            key={`${med.id}-time-${i}`}
                            className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-emerald-900 text-white"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}