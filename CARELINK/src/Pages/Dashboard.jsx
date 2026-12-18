import { useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  deleteField,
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
  Calendar,
  X,
} from 'lucide-react';
import {
  formatMinutesTo12h,
  getDailySlots,
  toDateKey,
  shiftDateKey,
  getDaySlotStates,
  getDaySummaryStatus,
  getLastWeekMissedSlotCount,
} from '../utils/medicationSchedule';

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

  return (
    Math.abs(new Date(lastSignIn).getTime() - new Date(created).getTime()) < 120000
  );
}

function calculateEndDate(startDateStr, totalTablets, timesPerDay) {
  const tablets = Number(totalTablets);
  const perDay = Number(timesPerDay);
  if (!startDateStr || !tablets || tablets <= 0 || !perDay || perDay <= 0) return '';

  const days = Math.ceil(tablets / perDay);
  const [year, month, day] = startDateStr.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days - 1);

  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [medications, setMedications] = useState([]);
  const [vitals, setVitals] = useState([]);
  const [records, setRecords] = useState([]);

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [timeValue, setTimeValue] = useState('');
  const [timePeriod, setTimePeriod] = useState('AM');
  const [startDate, setStartDate] = useState(() => toDateKey(new Date()));
  const [endDate, setEndDate] = useState('');
  const [totalTablets, setTotalTablets] = useState('');
  const [timesPerDay, setTimesPerDay] = useState('');
  const [statusError, setStatusError] = useState('');
  const [showSummary, setShowSummary] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [personalProfile, setPersonalProfile] = useState(null);
  const [bloodEntries, setBloodEntries] = useState([]);
  const [contactEntries, setContactEntries] = useState([]);
  const [allergyEntries, setAllergyEntries] = useState([]);
  const [noteEntries, setNoteEntries] = useState([]);
  const [includeAccountProfile, setIncludeAccountProfile] = useState(true);
  const [includeCareProfile, setIncludeCareProfile] = useState(true);

  useEffect(() => {
    if (totalTablets && timesPerDay && startDate) {
      const computed = calculateEndDate(startDate, totalTablets, timesPerDay);
      if (computed) setEndDate(computed);
    }
  }, [startDate, totalTablets, timesPerDay]);

  useEffect(() => {
    if (!currentUser?.uid) return;

    const subscriptions = [
      {
        path: ['users', currentUser.uid, 'medications'],
        setter: (snap) =>
          setMedications(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      },
      {
        path: ['users', currentUser.uid, 'vitals'],
        setter: (snap) =>
          setVitals(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      },
      {
        path: ['users', currentUser.uid, 'medicalHistory'],
        setter: (snap) =>
          setRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      },
      {
        path: ['users', currentUser.uid, 'personalProfiles'],
        setter: (snap) => setPersonalProfile(snap.docs[0]?.data() || null),
      },
      {
        path: ['users', currentUser.uid, 'bloodGroups'],
        setter: (snap) =>
          setBloodEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      },
      {
        path: ['users', currentUser.uid, 'emergencyContacts'],
        setter: (snap) =>
          setContactEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      },
      {
        path: ['users', currentUser.uid, 'allergies'],
        setter: (snap) =>
          setAllergyEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      },
      {
        path: ['users', currentUser.uid, 'careNotes'],
        setter: (snap) =>
          setNoteEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      },
    ];

    const unsubs = subscriptions.map(({ path, setter }) =>
      onSnapshot(
        query(collection(db, ...path), orderBy('createdAt', 'desc')),
        setter,
        (err) => setStatusError(err.message)
      )
    );

    return () => unsubs.forEach((unsub) => unsub());
  }, [currentUser]);

  async function handleAddMed(e) {
    e.preventDefault();
    if (!currentUser?.uid || !name.trim()) return;
    setStatusError('');

    const parsedTimesPerDay = timesPerDay ? Number(timesPerDay) : null;

    const formattedTime = timeValue.trim()
      ? timeValue
          .split(',')
          .map((part) => {
            const clean = part.trim();
            if (!clean) return '';
            if (/\b(am|pm|a\.m\.?|p\.m\.?)\b/i.test(clean)) return clean;
            return `${clean} ${timePeriod}`;
          })
          .filter(Boolean)
          .join(', ')
      : 'Anytime';

    const computedSlots = getDailySlots({
      time: formattedTime,
      timesPerDay: parsedTimesPerDay,
    });

    const finalTime =
      formattedTime !== 'Anytime'
        ? formattedTime
        : computedSlots.length > 0
        ? computedSlots.map(formatMinutesTo12h).join(', ')
        : 'Anytime';

    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'medications'), {
        name: name.trim(),
        dosage: dosage.trim() || 'As prescribed',
        time: finalTime,
        startDate: startDate || null,
        endDate: endDate || null,
        totalTablets: totalTablets ? Number(totalTablets) : null,
        timesPerDay: parsedTimesPerDay,
        status: 'Upcoming',
        doseLogs: {},
        createdAt: new Date().toISOString(),
      });

      setName('');
      setDosage('');
      setTimeValue('');
      setTimePeriod('AM');
      setStartDate(toDateKey(new Date()));
      setEndDate('');
      setTotalTablets('');
      setTimesPerDay('');
    } catch (err) {
      setStatusError(err.message || 'Could not add medication.');
    }
  }

  async function toggleDoseSlot(med, dateKey, slotIndex) {
    if (!currentUser?.uid) return;
    const slotKey = `${dateKey}_${slotIndex}`;
    const currentlyTaken = med.doseLogs?.[slotKey] === 'taken';

    try {
      await updateDoc(doc(db, 'users', currentUser.uid, 'medications', med.id), {
        [`doseLogs.${slotKey}`]: currentlyTaken ? deleteField() : 'taken',
      });
    } catch (err) {
      setStatusError(err.message || 'Could not update dose check-in.');
    }
  }

  async function toggleDayTaken(med, dateKey, daySlots) {
    if (!currentUser?.uid || !daySlots.length) return;
    const allTaken = daySlots.every((s) => s.state === 'Taken');
    const updates = {};

    daySlots.forEach((slot) => {
      updates[`doseLogs.${dateKey}_${slot.idx}`] = allTaken ? deleteField() : 'taken';
    });

    try {
      await updateDoc(doc(db, 'users', currentUser.uid, 'medications', med.id), updates);
    } catch (err) {
      setStatusError(err.message || 'Could not update day adherence.');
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

  const now = new Date();
  const todayKey = toDateKey(now);

  const daySections = [
    { label: 'Yesterday', dateKey: shiftDateKey(todayKey, -1) },
    { label: 'Today', dateKey: todayKey },
    { label: 'Tomorrow', dateKey: shiftDateKey(todayKey, 1) },
  ];

  const todaySlotCounts = medications.reduce(
    (acc, med) => {
      const slots = getDaySlotStates(med, todayKey, now);
      acc.taken += slots.filter((s) => s.state === 'Taken').length;
      acc.upcoming += slots.filter((s) => s.state === 'Upcoming').length;
      return acc;
    },
    { taken: 0, upcoming: 0 }
  );

  const missedCount = medications.reduce(
    (sum, med) => sum + getLastWeekMissedSlotCount(med, now),
    0
  );

  const latestVital = vitals[0];

  const calculatedDays =
    totalTablets && timesPerDay && Number(timesPerDay) > 0
      ? Math.ceil(Number(totalTablets) / Number(timesPerDay))
      : null;

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-slate-900">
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
            type="button"
            onClick={() => setShowSummary(true)}
            className="no-print inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-extrabold uppercase tracking-wider shadow transition-all cursor-pointer shrink-0"
          >
            <Printer className="w-4 h-4" />
            Printable Clinical Summary
          </button>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-emerald-600">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Doses Taken (Today)
              </span>
              <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">
              {todaySlotCounts.taken}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-amber-500">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Upcoming Doses (Today)
              </span>
              <Clock className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">
              {todaySlotCounts.upcoming}
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-[0_12px_30px_rgba(0,0,0,0.25)] p-5 border-b-4 border-rose-600">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Missed Doses
                </span>
                <p className="text-[11px] font-bold text-rose-700 mt-0.5">
                  Last 7 days
                </p>
              </div>
              <AlertCircle className="w-5 h-5 text-rose-600" />
            </div>
            <p className="text-3xl font-black text-slate-900 mt-2">{missedCount}</p>
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <h2 className="text-lg font-black text-slate-900 mb-1">Add Medication</h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              Schedule a daily dose, dosage, and course duration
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

              <div className="grid grid-cols-2 gap-3">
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
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={timeValue}
                      onChange={(e) => setTimeValue(e.target.value)}
                      placeholder="8:00 or 8:00, 2:00"
                      className="w-full min-w-0 border-2 border-slate-200 rounded-xl px-2.5 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                    />
                    <select
                      value={timePeriod}
                      onChange={(e) => setTimePeriod(e.target.value)}
                      aria-label="AM or PM"
                      className="border-2 border-slate-200 rounded-xl px-2 py-2 text-xs font-extrabold bg-white focus:outline-none focus:border-emerald-700 cursor-pointer"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                  />
                </div>
              </div>

              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 space-y-2">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
                  Auto-Calculate End Date (Optional)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      Total Tablets
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={totalTablets}
                      onChange={(e) => setTotalTablets(e.target.value)}
                      placeholder="e.g., 14"
                      className="w-full border border-emerald-200 bg-white rounded-lg px-2.5 py-1.5 text-xs font-bold focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1">
                      Times / Day
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={timesPerDay}
                      onChange={(e) => setTimesPerDay(e.target.value)}
                      placeholder="e.g., 2"
                      className="w-full border border-emerald-200 bg-white rounded-lg px-2.5 py-1.5 text-xs font-bold focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                </div>
                {calculatedDays !== null && (
                  <p className="text-[11px] font-bold text-emerald-800">
                    Duration: {calculatedDays} {calculatedDays === 1 ? 'day' : 'days'}
                    {endDate ? ` (ends ${endDate})` : ''}
                  </p>
                )}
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
              Grouped by day — tap a dose pill to toggle it, or use Taken to confirm the day&apos;s doses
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
              <div className="space-y-5">
                {daySections.map((day) => {
                  const rows = medications
                    .map((med) => ({
                      med,
                      slots: getDaySlotStates(med, day.dateKey, now),
                    }))
                    .filter((item) => item.slots.length > 0);

                  const dayMissedCount = rows.reduce(
                    (sum, item) =>
                      sum + item.slots.filter((s) => s.state === 'Missed').length,
                    0
                  );
                  const dayTakenCount = rows.reduce(
                    (sum, item) =>
                      sum + item.slots.filter((s) => s.state === 'Taken').length,
                    0
                  );

                  return (
                    <section
                      key={day.dateKey}
                      className="rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100 pb-2.5">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black text-slate-900">
                            {day.label}
                          </h3>
                          <span className="text-xs font-bold text-slate-500">
                            {day.dateKey}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border bg-emerald-100 text-emerald-900 border-emerald-200">
                            {dayTakenCount} Taken
                          </span>
                          {dayMissedCount > 0 && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border bg-rose-100 text-rose-800 border-rose-200">
                              {dayMissedCount} Missed
                            </span>
                          )}
                        </div>
                      </div>

                      {rows.length === 0 ? (
                        <p className="text-xs font-semibold text-slate-500 py-2">
                          No medications scheduled for this day.
                        </p>
                      ) : (
                        <ul className="space-y-2.5">
                          {rows.map(({ med, slots }) => {
                            const dayStatus = getDaySummaryStatus(slots);
                            const allTaken = slots.every((s) => s.state === 'Taken');

                            return (
                              <li
                                key={`${day.dateKey}-${med.id}`}
                                className="rounded-xl bg-white border border-emerald-100 p-3 space-y-2.5"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div className="space-y-0.5">
                                    <p className="text-sm font-extrabold text-slate-900">
                                      {med.name}{' '}
                                      <span className="font-semibold text-slate-600">
                                        • {med.dosage || 'As prescribed'} •{' '}
                                        {slots.map((s) => s.label).join(', ')}
                                      </span>
                                    </p>
                                    <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-800">
                                      <Calendar className="w-3 h-3" />
                                      <span>
                                        {med.startDate || '—'} to {med.endDate || 'Ongoing'}
                                      </span>
                                      {med.totalTablets && med.timesPerDay && (
                                        <span className="text-slate-500">
                                          ({med.totalTablets} tabs • {med.timesPerDay}x/day)
                                        </span>
                                      )}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => toggleDayTaken(med, day.dateKey, slots)}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition-colors cursor-pointer ${
                                        allTaken
                                          ? 'bg-emerald-700 text-white border-emerald-700'
                                          : 'bg-white text-emerald-900 border-emerald-300 hover:bg-emerald-50'
                                      }`}
                                    >
                                      <CheckCircle2 className="w-3.5 h-3.5" />
                                      {allTaken ? 'Taken' : 'Mark Taken'}
                                    </button>

                                    <span
                                      className={`px-3 py-1 rounded-full text-xs font-extrabold border ${getStatusBadge(
                                        dayStatus
                                      )}`}
                                    >
                                      {dayStatus}
                                    </span>

                                    <button
                                      type="button"
                                      onClick={() => handleDeleteMed(med.id)}
                                      className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                                      title="Delete medication"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                  {slots.map((slot) => {
                                    const isTaken = slot.state === 'Taken';
                                    const isMissed = slot.state === 'Missed';

                                    return (
                                      <button
                                        key={slot.idx}
                                        type="button"
                                        onClick={() => toggleDoseSlot(med, day.dateKey, slot.idx)}
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition-colors cursor-pointer ${
                                          isTaken
                                            ? 'bg-emerald-700 text-white border-emerald-700'
                                            : isMissed
                                            ? 'bg-rose-100 text-rose-800 border-rose-200 hover:bg-rose-200'
                                            : 'bg-amber-100 text-amber-900 border-amber-200 hover:bg-amber-200'
                                        }`}
                                        title="Click to toggle this dose"
                                      >
                                        {isTaken && <CheckCircle2 className="w-3 h-3" />}
                                        {slot.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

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
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
                <button
                  type="button"
                  onClick={() => setShowSummary(false)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                  aria-label="Close summary"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="no-print flex flex-wrap gap-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-slate-800">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAccountProfile}
                  onChange={(e) => setIncludeAccountProfile(e.target.checked)}
                  className="accent-emerald-800"
                />
                Include Account Profile
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCareProfile}
                  onChange={(e) => setIncludeCareProfile(e.target.checked)}
                  className="accent-emerald-800"
                />
                Include Care Profile
              </label>
            </div>

            {includeAccountProfile && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2">
                  Account Profile
                </h3>
                {personalProfile ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs font-bold text-slate-800">
                    <p>Full Name: {personalProfile.fullName}</p>
                    <p>Username: {personalProfile.username}</p>
                    <p>Age: {personalProfile.age}</p>
                    <p>DOB: {personalProfile.dob}</p>
                    <p>Weight: {personalProfile.weight}</p>
                    <p>Nationality: {personalProfile.nationality}</p>
                    <p>Phone: {personalProfile.phone}</p>
                    <p>Alt Phone: {personalProfile.altPhone}</p>
                    <p className="sm:col-span-2">Guardian: {personalProfile.guardian}</p>
                    <p className="sm:col-span-2">Email: {currentUser?.email || '—'}</p>
                  </div>
                ) : (
                  <p className="text-xs font-bold text-slate-800">
                    Name: {currentUser?.displayName || '—'} • Email: {currentUser?.email || '—'}
                  </p>
                )}
              </div>
            )}

            {includeCareProfile && (
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-900 mb-2">
                  Care Profile
                </h3>
                {bloodEntries.length === 0 &&
                contactEntries.length === 0 &&
                allergyEntries.length === 0 &&
                noteEntries.length === 0 ? (
                  <p className="text-xs text-slate-500">No care profile saved yet.</p>
                ) : (
                  <div className="space-y-1 text-xs font-bold text-slate-800">
                    <p>
                      Blood Group:{' '}
                      {bloodEntries.map((r) => r.bloodType).filter(Boolean).join(', ') || '—'}
                    </p>
                    <p>
                      Emergency Contact:{' '}
                      {contactEntries
                        .map((r) => r.emergencyContact)
                        .filter(Boolean)
                        .join(' | ') || '—'}
                    </p>
                    <p>
                      Allergies:{' '}
                      {allergyEntries.map((r) => r.allergy).filter(Boolean).join(', ') || '—'}
                    </p>
                    <p>
                      Care Notes:{' '}
                      {noteEntries.map((r) => r.note).filter(Boolean).join(' • ') || '—'}
                    </p>
                  </div>
                )}
              </div>
            )}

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
                      • {m.name} ({m.dosage}) — {m.time}
                      {m.startDate || m.endDate
                        ? ` | ${m.startDate || '—'} to ${m.endDate || 'Ongoing'}`
                        : ''}
                      {` [${getDaySummaryStatus(getDaySlotStates(m, todayKey, now))}]`}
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