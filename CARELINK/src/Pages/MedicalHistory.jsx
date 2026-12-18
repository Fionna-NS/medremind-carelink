import { useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  setDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../Services/firebase';
import Navbar from '../components/Navbar';
import { FileText, Plus, Search, Trash2 } from 'lucide-react';
import Sidebar from '../components/Sidebar';

const RECORD_CATEGORIES = [
  'Diagnosis',
  'Completed Lab Test',
  'Allergy',
  'Physician/Hospital Note',
];

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function MedicalHistory() {
  const { currentUser } = useAuth();
  const [records, setRecords] = useState([]);
  const [syncedAllergies, setSyncedAllergies] = useState([]);

  const [category, setCategory] = useState('Diagnosis');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusError, setStatusError] = useState('');
  const [sidebarOpen,setSidebarOpen] =useState(false); 

 
    useEffect(() => {
    if (!currentUser?.uid) return;
    const recordsRef = collection(db, 'users', currentUser.uid, 'medicalHistory');
    const allergiesRef = collection(db, 'users', currentUser.uid, 'allergies');

    const unsubRecords = onSnapshot(
      query(recordsRef, orderBy('createdAt', 'desc')),
      (snap) => setRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setStatusError(err.message)
    );

    const unsubAllergies = onSnapshot(
      query(allergiesRef, orderBy('createdAt', 'desc')),
      (snap) =>
        setSyncedAllergies(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setStatusError(err.message)
    );

    return () => {
      unsubRecords();
      unsubAllergies();
    };
  }, [currentUser]);
    

  async function handleAddRecord(e) {
    e.preventDefault();
    if (!currentUser?.uid || !title.trim()) return;
    setStatusError('');

    const cleanCategory = category;
    const cleanTitle = title.trim();
    const cleanNotes = notes.trim();
    const nowIso = new Date().toISOString();

    try {
      const docRef = await addDoc(
        collection(db, 'users', currentUser.uid, 'medicalHistory'),
        {
          category: cleanCategory,
          title: cleanTitle,
          notes: cleanNotes,
          createdAt: nowIso,
        }
      );

      if (cleanCategory === 'Allergy') {
        const allergyText = cleanNotes
          ? `${cleanTitle} (${cleanNotes})`
          : cleanTitle;

        await setDoc(
          doc(db, 'users', currentUser.uid, 'allergies', docRef.id),
          {
            allergy: allergyText,
            createdAt: nowIso,
          }
        );
      }

      setCategory('Diagnosis');
      setTitle('');
      setNotes('');
    } catch (err) {
      setStatusError(err.message || 'Could not save medical record.');
    }
  }

 async function handleDeleteRecord(rec) {
    if (!currentUser?.uid || !rec?.id) return;
    try {
      if (rec.fromCareProfile) {
        await deleteDoc(doc(db, 'users', currentUser.uid, 'allergies', rec.id));
        return;
      }

      await deleteDoc(
        doc(db, 'users', currentUser.uid, 'medicalHistory', rec.id)
      );
      if (rec.category === 'Allergy') {
        await deleteDoc(
          doc(db, 'users', currentUser.uid, 'allergies', rec.id)
        ).catch(() => {});
      }
    } catch (err) {
      setStatusError(err.message || 'Could not remove medical record.');
    }
  }

  const existingIds = new Set(records.map((r) => r.id));

  const careProfileAllergyItems = syncedAllergies
    .filter((item) => !existingIds.has(item.id) && item.allergy)
    .map((item) => ({
      id: item.id,
      category: 'Allergy',
      title: item.allergy,
      notes: 'Synced from Care Profile',
      createdAt: item.createdAt || '',
      fromCareProfile: true,
    }));

  const combinedRecords = [...records, ...careProfileAllergyItems].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );

  const filteredRecords = combinedRecords.filter((rec) => {
    const matchesCategory =
      categoryFilter === 'All' || rec.category === categoryFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (rec.title || '').toLowerCase().includes(q) ||
      (rec.notes || '').toLowerCase().includes(q) ||
      (rec.category || '').toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-slate-900">
      {/* Forest Green Ambient Glow Orbs */}
      <div className="no-print pointer-events-none absolute -top-28 right-0 w-[34rem] h-[34rem] rounded-full bg-emerald-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute top-1/2 -left-28 w-[28rem] h-[28rem] rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute -bottom-24 right-1/3 w-96 h-96 rounded-full bg-lime-400/10 blur-3xl" />

      <Navbar onOpenSidebar={() => setSidebarOpen(true)} />
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)}/>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {statusError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-lg">
            {statusError}
          </div>
        )}

        {/* Header Card */}
        <section className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.3)] p-6 border border-white/70">
          <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-teal-100 text-teal-900">
            Portable Medical History &amp; Care Transition Vault
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-2">
            Clinical History Vault
          </h1>
          <p className="text-sm font-medium text-slate-600 mt-1">
            Organize Diagnoses, Completed Lab Tests &amp; Results, Allergies, and Physician/Hospital Notes.
          </p>
        </section>

        {/* Add Form + Searchable Vault */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <h2 className="text-lg font-black text-slate-900 mb-1">Add Clinical Record</h2>
            <p className="text-xs font-semibold text-slate-500 mb-4">
              Store key background for seamless care transitions
            </p>

            <form onSubmit={handleAddRecord} className="space-y-3">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Record Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold bg-white focus:outline-none focus:border-emerald-700 transition-colors"
                >
                  {RECORD_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Penicillin Allergy / HbA1c Lab"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Clinical Details / Results
                </label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Results, reaction details, hospital name, or doctor instructions..."
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-extrabold shadow transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Save to Vault
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-lg font-black text-slate-900">
                  Saved Records ({filteredRecords.length})
                </h2>
                <p className="text-xs font-semibold text-slate-500">
                  Filter by category or search across titles and notes
                </p>
              </div>
            </div>

            {/* Search & Category Pills */}
            <div className="space-y-3 mb-4">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search diagnoses, lab tests, allergies, or notes..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-slate-200 text-sm font-semibold focus:outline-none focus:border-emerald-700 transition-colors"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['All', ...RECORD_CATEGORIES].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-emerald-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="border-2 border-dashed border-emerald-200 rounded-xl p-8 text-center">
                <FileText className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">
                  {records.length === 0
                    ? 'No medical history records yet'
                    : 'No matching records found'}
                </p>
                <p className="text-xs font-medium text-slate-500 mt-1">
                  Add diagnoses, lab results, allergies, or physician notes using the form.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {filteredRecords.map((rec) => (
                  <li
                    key={rec.id}
                    className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-100"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-200 text-emerald-950">
                          {rec.category || 'Clinical Note'}
                        </span>
                        {rec.createdAt && (
                          <span className="text-[11px] font-semibold text-slate-400">
                            {formatTimestamp(rec.createdAt)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-extrabold text-slate-900">{rec.title}</p>
                      {rec.notes && (
                        <p className="text-xs text-slate-700 mt-1">{rec.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => handleDeleteRecord(rec)}
                      className="p-1.5 text-slate-400 hover:text-red-600 shrink-0 cursor-pointer"
                      title="Delete medical record"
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