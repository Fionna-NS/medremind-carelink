import { useEffect, useMemo, useState } from 'react';
import { collection, doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../Services/firebase';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import {
  getDaySlotStates,
  getDaySummaryStatus,
  toDateKey,
} from '../utils/medicationSchedule';
import {
  CalendarDays,
  Pill,
  Clock,
  ChevronLeft,
  ChevronRight,
  X,
  StickyNote,
  Calendar as CalendarIcon,
} from 'lucide-react';

function normalizeDateKey(value) {
  if (!value) return null;
  if (typeof value === 'string') return value.slice(0, 10);
  if (value?.toDate) return toDateKey(value.toDate());
  return null;
}

function getMedsForDate(medications, dateKey) {
  return medications.filter((med) => {
    const start = normalizeDateKey(med.startDate ?? med.date);
    const end = normalizeDateKey(med.endDate);
    if (!start && !end) return true;
    if (start && dateKey < start) return false;
    if (end && dateKey > end) return false;
    return true;
  });
}

function getSlotPillStyle(state) {
  if (state === 'Taken') {
    return 'bg-emerald-700 text-white border-emerald-700';
  }
  if (state === 'Missed') {
    return 'bg-rose-100 text-rose-800 border-rose-300';
  }
  return 'bg-amber-100 text-amber-900 border-amber-200';
}

function getSummaryBadgeStyle(status) {
  if (status === 'Taken') {
    return 'bg-emerald-100 text-emerald-900 border-emerald-200';
  }
  if (status === 'Missed') {
    return 'bg-rose-100 text-rose-800 border-rose-300';
  }
  return 'bg-amber-100 text-amber-900 border-amber-200';
}

export default function DoseCalendar() {
  const { currentUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [medications, setMedications] = useState([]);
  const [noteDates, setNoteDates] = useState(() => new Set());
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(new Date()));
  const [modalOpen, setModalOpen] = useState(false);

  const [dayNote, setDayNote] = useState('');
  const [noteLoading, setNoteLoading] = useState(false);
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteStatus, setNoteStatus] = useState('');

  useEffect(() => {
    if (!currentUser?.uid) return;
    const medsRef = collection(db, 'users', currentUser.uid, 'medications');
    const unsubMeds = onSnapshot(medsRef, (snap) => {
      setMedications(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });

    const notesRef = collection(db, 'users', currentUser.uid, 'calendarNotes');
    const unsubNotes = onSnapshot(notesRef, (snap) => {
      const next = new Set();
      snap.docs.forEach((d) => {
        if ((d.data()?.note || '').trim()) next.add(d.id);
      });
      setNoteDates(next);
    });

    return () => {
      unsubMeds();
      unsubNotes();
    };
  }, [currentUser]);

  useEffect(() => {
    if (!modalOpen || !selectedDate || !currentUser?.uid) return;
    let cancelled = false;

    async function loadDayNote() {
      setNoteLoading(true);
      setNoteStatus('');
      try {
        const snap = await getDoc(
          doc(db, 'users', currentUser.uid, 'calendarNotes', selectedDate)
        );
        if (!cancelled) {
          setDayNote(snap.exists() ? snap.data().note || '' : '');
        }
      } catch (err) {
        if (!cancelled) setNoteStatus(err?.message || 'Could not load note.');
      } finally {
        if (!cancelled) setNoteLoading(false);
      }
    }

    loadDayNote();
    return () => {
      cancelled = true;
    };
  }, [modalOpen, selectedDate, currentUser]);

  async function handleSaveNote(e) {
    e.preventDefault();
    if (!currentUser?.uid || !selectedDate) return;
    setNoteSaving(true);
    setNoteStatus('');
    try {
      await setDoc(
        doc(db, 'users', currentUser.uid, 'calendarNotes', selectedDate),
        {
          date: selectedDate,
          note: dayNote.trim(),
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      setNoteStatus('Saved');
    } catch (err) {
      setNoteStatus(err?.message || 'Could not save note.');
    } finally {
      setNoteSaving(false);
    }
  }

  const now = new Date();
  const todayKey = toDateKey(now);

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const cells = [];
    for (let i = 0; i < firstDayIndex; i += 1) cells.push(null);
    for (let day = 1; day <= totalDays; day += 1) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [currentMonth]);

  const monthLabel = currentMonth.toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  });

  const todayMeds = useMemo(
    () => getMedsForDate(medications, todayKey),
    [medications, todayKey]
  );

  const scheduledMeds = useMemo(
    () => getMedsForDate(medications, selectedDate),
    [medications, selectedDate]
  );

  const selectedDateLabel = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString([], {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDate]);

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
            Click any date to open its sub-window with calculated dose times, missed-dose alerts, and day notes.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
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
                if (!dateObj) return <div key={`empty-${idx}`} className="min-h-20" />;
                const key = toDateKey(dateObj);
                const isSelected = key === selectedDate && modalOpen;
                const dayMeds = getMedsForDate(medications, key);
                const hasNote = noteDates.has(key);

                const dayMissedCount = dayMeds.reduce(
                  (sum, med) =>
                    sum +
                    getDaySlotStates(med, key, now).filter((s) => s.state === 'Missed')
                      .length,
                  0
                );

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSelectedDate(key);
                      setModalOpen(true);
                    }}
                    className={`min-h-20 p-1.5 rounded-xl text-left flex flex-col justify-between transition cursor-pointer border ${
                      isSelected
                        ? 'bg-emerald-800 text-white border-emerald-900 shadow'
                        : dayMissedCount > 0
                        ? 'bg-rose-50/90 text-rose-950 border-rose-500 hover:bg-rose-100/80'
                        : 'bg-emerald-50/60 text-slate-800 border-emerald-100 hover:bg-emerald-100/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-black">{dateObj.getDate()}</span>
                      <div className="flex items-center gap-1">
                        {dayMissedCount > 0 && !isSelected && (
                          <span className="text-[9px] font-black px-1 rounded bg-rose-600 text-white">
                            {dayMissedCount}M
                          </span>
                        )}
                        {hasNote && (
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isSelected ? 'bg-lime-300' : 'bg-emerald-600'
                            }`}
                            title="Has note"
                          />
                        )}
                      </div>
                    </div>

                    <div className="space-y-1 mt-1 overflow-hidden">
                      {dayMeds.slice(0, 2).map((med) => {
                        const medName = med.name || med.medicationName || 'Drug';
                        const slots = getDaySlotStates(med, key, now);
                        const labels = slots.map((s) => s.label);
                        const previewLabel =
                          labels.length > 1
                            ? `${labels[0]} +${labels.length - 1}`
                            : `${labels[0] || 'Dose'} • ${medName}`;
                        const hasMissed = slots.some((s) => s.state === 'Missed');

                        return (
                          <div
                            key={med.id}
                            className={`text-[10px] leading-tight font-bold px-1.5 py-0.5 rounded truncate border ${
                              isSelected
                                ? 'bg-white/15 text-emerald-50 border-white/20'
                                : hasMissed
                                ? 'bg-rose-100 text-rose-900 border-rose-300'
                                : 'bg-white text-emerald-950 border-emerald-200/80'
                            }`}
                            title={`${medName} — ${labels.join(', ')}`}
                          >
                            {previewLabel}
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

          <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">Drugs &amp; Dose Times</h2>
                <p className="text-xs font-semibold text-slate-500">
                  Today: {todayKey}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="text-xs font-extrabold px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 hover:bg-emerald-100 cursor-pointer"
              >
                Open {selectedDate}
              </button>
            </div>

            {todayMeds.length === 0 ? (
              <div className="border-2 border-dashed border-emerald-200 rounded-xl p-6 text-center">
                <Pill className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No drugs listed for today</p>
              </div>
            ) : (
              <ul className="space-y-3">
                {todayMeds.map((med) => {
                  const slots = getDaySlotStates(med, todayKey, now);
                  const dayStatus = getDaySummaryStatus(slots);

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
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getSummaryBadgeStyle(
                            dayStatus
                          )}`}
                        >
                          {dayStatus}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-600">
                        Dosage: {med.dosage || med.dose || 'As prescribed'}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <Clock className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                        {slots.map((slot) => (
                          <span
                            key={`${med.id}-time-${slot.idx}`}
                            className={`text-[11px] font-extrabold px-2 py-0.5 rounded-md border ${getSlotPillStyle(
                              slot.state
                            )}`}
                          >
                            {slot.label}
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

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-xl w-full max-h-[88vh] overflow-y-auto p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b pb-3 gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {selectedDate}
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5">
                  {selectedDateLabel}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close day sub-window"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                Scheduled Medications ({scheduledMeds.length})
              </h4>

              {scheduledMeds.length === 0 ? (
                <p className="text-xs text-slate-500">No medications active on this date.</p>
              ) : (
                <ul className="space-y-2.5">
                  {scheduledMeds.map((med) => {
                    const slots = getDaySlotStates(med, selectedDate, now);
                    const dayStatus = getDaySummaryStatus(slots);

                    return (
                      <li
                        key={med.id}
                        className="p-3.5 rounded-xl border border-emerald-100 bg-emerald-50/70 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-black text-slate-900">
                            {med.name || med.medicationName || 'Medication'}{' '}
                            <span className="font-semibold text-slate-600">
                              • {med.dosage || med.dose || 'As prescribed'}
                            </span>
                          </p>
                          <span
                            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${getSummaryBadgeStyle(
                              dayStatus
                            )}`}
                          >
                            {dayStatus}
                          </span>
                        </div>

                        {(med.startDate || med.endDate) && (
                          <p className="text-[11px] font-bold text-slate-600">
                            Course: {med.startDate || '—'} to {med.endDate || 'Ongoing'}
                            {med.totalTablets && med.timesPerDay
                              ? ` (${med.totalTablets} tablets • ${med.timesPerDay}x/day)`
                              : ''}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-1.5">
                          {slots.map((slot) => (
                            <span
                              key={`${med.id}-modal-time-${slot.idx}`}
                              className={`text-[11px] font-extrabold px-2.5 py-1 rounded-md border ${getSlotPillStyle(
                                slot.state
                              )}`}
                            >
                              Dose {slot.idx + 1}: {slot.label}
                            </span>
                          ))}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <form onSubmit={handleSaveNote} className="space-y-2 pt-3 border-t">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <StickyNote className="w-3.5 h-3.5 text-emerald-700" />
                Day Notes
              </label>
              <textarea
                rows={3}
                disabled={noteLoading}
                value={dayNote}
                onChange={(e) => setDayNote(e.target.value)}
                placeholder="Add observations, side effects, missed dose reasons, or clinic reminders..."
                className="w-full border-2 border-slate-200 rounded-xl p-2.5 text-xs font-semibold focus:outline-none focus:border-emerald-700"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-700">{noteStatus}</span>
                <button
                  type="submit"
                  disabled={noteSaving || noteLoading}
                  className="px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {noteSaving ? 'Saving...' : 'Save Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}