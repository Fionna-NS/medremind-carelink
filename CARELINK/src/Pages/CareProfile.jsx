import { useEffect, useState } from 'react';
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../Services/firebase';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { UserCircle2, Save, ShieldAlert, PhoneCall, Droplets } from 'lucide-react';

function formatSavedDate(isoString) {
  if (!isoString) return '—';
  const parsed = new Date(isoString);
  return Number.isNaN(parsed.getTime()) ? isoString : parsed.toLocaleDateString();
}

export default function CareProfile() {
  const { currentUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [bloodType, setBloodType] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyNumber, setEmergencyNumber] = useState('');
  const [allergies, setAllergies] = useState('');
  const [careNotes, setCareNotes] = useState('');

  const [bloodEntries, setBloodEntries] = useState([]);
  const [contactEntries, setContactEntries] = useState([]);
  const [allergyEntries, setAllergyEntries] = useState([]);
  const [noteEntries, setNoteEntries] = useState([]);

  const [savedNotice, setSavedNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!currentUser?.uid) return;
    setErrorMsg('');

    const bloodRef = query(
      collection(db, 'users', currentUser.uid, 'bloodGroups'),
      orderBy('createdAt', 'desc')
    );
    const contactsRef = query(
      collection(db, 'users', currentUser.uid, 'emergencyContacts'),
      orderBy('createdAt', 'desc')
    );
    const allergiesRef = query(
      collection(db, 'users', currentUser.uid, 'allergies'),
      orderBy('createdAt', 'desc')
    );
    const notesRef = query(
      collection(db, 'users', currentUser.uid, 'careNotes'),
      orderBy('createdAt', 'desc')
    );

    const unsubBlood = onSnapshot(
      bloodRef,
      (snap) => setBloodEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setErrorMsg(err.message || 'Could not load blood group list.')
    );

    const unsubContacts = onSnapshot(
      contactsRef,
      (snap) => setContactEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setErrorMsg(err.message || 'Could not load emergency contact list.')
    );

    const unsubAllergies = onSnapshot(
      allergiesRef,
      (snap) => setAllergyEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setErrorMsg(err.message || 'Could not load allergies list.')
    );

    const unsubNotes = onSnapshot(
      notesRef,
      (snap) => setNoteEntries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setErrorMsg(err.message || 'Could not load care notes list.')
    );

    return () => {
      unsubBlood();
      unsubContacts();
      unsubAllergies();
      unsubNotes();
    };
  }, [currentUser]);

  async function handleSave(e) {
    e.preventDefault();
    setErrorMsg('');
    setSavedNotice('');

    if (!currentUser?.uid) {
      setErrorMsg('Sign in to save care profile entries.');
      return;
    }

    const cleanBlood = bloodType.trim();
    const cleanEmergencyName = emergencyName.trim();
    const cleanEmergencyNumber = emergencyNumber.trim();
    const combinedEmergency =
      cleanEmergencyName && cleanEmergencyNumber
        ? `${cleanEmergencyName} • ${cleanEmergencyNumber}`
        : cleanEmergencyName || cleanEmergencyNumber;
    const cleanAllergy = allergies.trim();
    const cleanNotes = careNotes.trim();

    if (!cleanBlood && !combinedEmergency && !cleanAllergy && !cleanNotes) {
      setErrorMsg('Enter at least one field before saving.');
      return;
    }

    const nowIso = new Date().toISOString();
    const writes = [];

    if (cleanBlood) {
      writes.push(
        addDoc(collection(db, 'users', currentUser.uid, 'bloodGroups'), {
          bloodType: cleanBlood,
          createdAt: nowIso,
        })
      );
    }

    if (combinedEmergency) {
      writes.push(
        addDoc(collection(db, 'users', currentUser.uid, 'emergencyContacts'), {
          emergencyContact: combinedEmergency,
          createdAt: nowIso,
        })
      );
    }

    if (cleanAllergy) {
      writes.push(
        addDoc(collection(db, 'users', currentUser.uid, 'allergies'), {
          allergy: cleanAllergy,
          createdAt: nowIso,
        })
      );
    }

    if (cleanNotes) {
      writes.push(
        addDoc(collection(db, 'users', currentUser.uid, 'careNotes'), {
          note: cleanNotes,
          createdAt: nowIso,
        })
      );
    }

    try {
      await Promise.all(writes);
      setBloodType('');
      setEmergencyName('');
      setEmergencyNumber('');
      setAllergies('');
      setCareNotes('');
      setSavedNotice('Saved to its own separate table without altering previous entries.');
    } catch (err) {
      setErrorMsg(err?.message || 'Could not save care profile entry.');
    }
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-emerald-950 via-green-900 to-teal-950 text-slate-900">
      <div className="no-print pointer-events-none absolute -top-28 right-0 w-[34rem] h-[34rem] rounded-full bg-emerald-500/20 blur-3xl animate-float-slow" />
      <div className="no-print pointer-events-none absolute top-1/2 -left-28 w-[28rem] h-[28rem] rounded-full bg-teal-500/20 blur-3xl animate-float-slow" />

      <Navbar onOpenSidebar={() => setSidebarOpen(true)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-bold p-3 rounded-lg">
            {errorMsg}
          </div>
        )}
        {savedNotice && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold p-3 rounded-lg">
            {savedNotice}
          </div>
        )}

        <section className="bg-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.3)] p-6 border border-white/70 flex items-center gap-4">
          <UserCircle2 className="w-12 h-12 text-emerald-700 shrink-0" />
          <div className="min-w-0">
            <span className="inline-block text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded bg-emerald-100 text-emerald-900">
              Sidebar Profile &amp; Care Details
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-1 truncate">
              {currentUser?.displayName || 'CareLink Member'}
            </h1>
            <p className="text-sm font-medium text-slate-600 truncate">
              {currentUser?.email || 'Signed-in account'}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
          <h2 className="text-lg font-black text-slate-900 mb-4">
            Key Clinical &amp; Emergency Details
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" />
                  Blood Group
                </label>
                <input
                  type="text"
                  value={bloodType}
                  onChange={(e) => setBloodType(e.target.value)}
                  placeholder="e.g., O+ or A-"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                    <PhoneCall className="w-3.5 h-3.5" />
                    Emergency Contact Name
                  </label>
                  <input
                    type="text"
                    value={emergencyName}
                    onChange={(e) =>
                      setEmergencyName(
                        e.target.value.replace(/[^a-zA-Z\s.'-]/g, '')
                      )
                    }
                    placeholder="Letters only"
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                    <PhoneCall className="w-3.5 h-3.5" />
                    Emergency Contact Number
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={emergencyNumber}
                    onChange={(e) =>
                      setEmergencyNumber(
                        e.target.value.replace(/[^0-9+\-\s]/g, '')
                      )
                    }
                    placeholder="Numbers only"
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                Known Drug / Food Allergies
              </label>
              <input
                type="text"
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g., Penicillin, NSAIDs, or None known"
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                Clinic / Care Notes
              </label>
              <textarea
                rows={3}
                value={careNotes}
                onChange={(e) => setCareNotes(e.target.value)}
                placeholder="Notes to bring up at follow-up visits..."
                className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-extrabold shadow transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Care Profile
            </button>
          </form>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <div className="space-y-5">
            <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
              <h2 className="text-lg font-black text-slate-900 mb-3">
                Blood Group
              </h2>

              {bloodEntries.length === 0 ? (
                <p className="text-xs font-semibold text-slate-500">
                  No blood group entries saved yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-emerald-100 text-[11px] font-extrabold uppercase text-slate-500">
                        <th className="py-2.5 px-3">Blood Group</th>
                        <th className="py-2.5 px-3">Date Saved</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bloodEntries.map((row) => (
                        <tr
                          key={row.id}
                          className="bg-emerald-50/60 border-b border-emerald-100 font-bold text-slate-800"
                        >
                          <td className="py-3 px-3">{row.bloodType || '—'}</td>
                          <td className="py-3 px-3 text-emerald-900 whitespace-nowrap">
                            {formatSavedDate(row.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
              <h2 className="text-lg font-black text-slate-900 mb-3">
                Emergency Contact
              </h2>

              {contactEntries.length === 0 ? (
                <p className="text-xs font-semibold text-slate-500">
                  No emergency contacts saved yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-emerald-100 text-[11px] font-extrabold uppercase text-slate-500">
                        <th className="py-2.5 px-3">Emergency Contact</th>
                        <th className="py-2.5 px-3">Date Saved</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contactEntries.map((row) => (
                        <tr
                          key={row.id}
                          className="bg-emerald-50/60 border-b border-emerald-100 font-bold text-slate-800"
                        >
                          <td className="py-3 px-3">{row.emergencyContact || '—'}</td>
                          <td className="py-3 px-3 text-emerald-900 whitespace-nowrap">
                            {formatSavedDate(row.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-5">
            <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
              <h2 className="text-lg font-black text-slate-900 mb-3">
                Allergies
              </h2>

              {allergyEntries.length === 0 ? (
                <p className="text-xs font-semibold text-slate-500">
                  No allergies saved yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-emerald-100 text-[11px] font-extrabold uppercase text-slate-500">
                        <th className="py-2.5 px-3">Allergy</th>
                        <th className="py-2.5 px-3">Date Saved</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allergyEntries.map((row) => (
                        <tr
                          key={row.id}
                          className="bg-emerald-50/60 border-b border-emerald-100 font-bold text-slate-800"
                        >
                          <td className="py-3 px-3">{row.allergy || '—'}</td>
                          <td className="py-3 px-3 text-emerald-900 whitespace-nowrap">
                            {formatSavedDate(row.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
              <h2 className="text-lg font-black text-slate-900 mb-3">
                Care Notes
              </h2>

              {noteEntries.length === 0 ? (
                <p className="text-xs font-semibold text-slate-500">
                  No care notes saved yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-emerald-100 text-[11px] font-extrabold uppercase text-slate-500">
                        <th className="py-2.5 px-3">Care Note</th>
                        <th className="py-2.5 px-3">Date Saved</th>
                      </tr>
                    </thead>
                    <tbody>
                      {noteEntries.map((row) => (
                        <tr
                          key={row.id}
                          className="bg-emerald-50/60 border-b border-emerald-100 font-bold text-slate-800"
                        >
                          <td className="py-3 px-3">{row.note || '—'}</td>
                          <td className="py-3 px-3 text-emerald-900 whitespace-nowrap">
                            {formatSavedDate(row.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}