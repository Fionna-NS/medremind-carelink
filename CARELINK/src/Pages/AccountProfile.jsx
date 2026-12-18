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
import { UserCircle2, Save, ShieldCheck, Phone } from 'lucide-react';

function formatSavedDate(isoString) {
  if (!isoString) return '—';
  const parsed = new Date(isoString);
  return Number.isNaN(parsed.getTime()) ? isoString : parsed.toLocaleDateString();
}


function calculateAgeFromDob(dobStr) {
  if (!dobStr) return '';
  const [year, month, day] = dobStr.split('-').map(Number);
  if (!year || !month || !day) return '';

  const today = new Date();
  let calculated = today.getFullYear() - year;
  const hasHadBirthday =
    today.getMonth() + 1 > month ||
    (today.getMonth() + 1 === month && today.getDate() >= day);

  if (!hasHadBirthday) calculated -= 1;
  return calculated >= 0 ? String(calculated) : '';
}

export default function AccountProfile() {
  const { currentUser } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [age, setAge] = useState('');
  const [dob, setDob] = useState('');
  const [weight, setWeight] = useState('');
  const [nationality, setNationality] = useState('');
  const [phone, setPhone] = useState('');
  const [altPhone, setAltPhone] = useState('');
  const [guardianName, setGuardianName] = useState('');
  const [guardianContact, setGuardianContact] = useState('');

function handleDobChange(e) {
  const nextDob = e.target.value;
  setDob(nextDob);
  setAge(calculateAgeFromDob(nextDob));
}

  const [profiles, setProfiles] = useState([]);
  const [savedNotice, setSavedNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const numericAge = Number(age);
  const isMinor = age.trim() !== '' && !Number.isNaN(numericAge) && numericAge < 18;

  useEffect(() => {
    if (!currentUser?.uid) return;
    setErrorMsg('');

    const q = query(
      collection(db, 'users', currentUser.uid, 'personalProfiles'),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(
      q,
      (snap) => setProfiles(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => setErrorMsg(err.message || 'Could not load personal profile entries.')
    );

    return () => unsub();
  }, [currentUser]);

  async function handleSave(e) {
    e.preventDefault();
    setErrorMsg('');
    setSavedNotice('');

    if (!currentUser?.uid) {
      setErrorMsg('Sign in to save personal profile details.');
      return;
    }

    if (!fullName.trim() && !username.trim() && !age.trim() && !dob.trim()) {
      setErrorMsg('Enter at least your name, nickname/username, age, or DOB.');
      return;
    }

    try {
      await addDoc(collection(db, 'users', currentUser.uid, 'personalProfiles'), {
        fullName: fullName.trim() || '—',
        username: username.trim() || '—',
        age: age.trim() || '—',
        dob: dob.trim() || '—',
        weight: weight.trim() || '—',
        nationality: nationality.trim() || '—',
        phone: phone.trim() || '—',
        altPhone: altPhone.trim() || '—',
        guardian: isMinor
          ? `${guardianName.trim() || 'Guardian'}${
              guardianContact.trim() ? ` (${guardianContact.trim()})` : ''
            }`
          : 'Not required (18+)',
        createdAt: new Date().toISOString(),
      });

      setFullName('');
      setUsername('');
      setAge('');
      setDob('');
      setWeight('');
      setNationality('');
      setPhone('');
      setAltPhone('');
      setGuardianName('');
      setGuardianContact('');
      setSavedNotice('Personal profile saved to table below.');
    } catch (err) {
      setErrorMsg(err?.message || 'Could not save personal profile.');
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
              Sidebar Account &amp; Personal Info
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-1 truncate">
              {currentUser?.displayName || 'Personal Profile'}
            </h1>
            <p className="text-sm font-medium text-slate-600 truncate">
              {currentUser?.email || 'Signed-in account'}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
          <h2 className="text-lg font-black text-slate-900 mb-4">
            Personal Details
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g., Mercy Mureithi"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Nickname / Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., @becca"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>

             <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Age (Auto from DOB)
                </label>
                <input
                  type="number"
                  min="0"
                  max="130"
                  readOnly
                  value={age}
                  placeholder="Select DOB"
                  className="w-full border-2 border-slate-200 bg-slate-50 rounded-xl px-3 py-2 text-sm font-bold text-slate-700 focus:outline-none"
                />
              </div>

             <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Date of Birth (DOB)
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={handleDobChange}
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Weight
                </label>
                <input
                  type="text"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="e.g., 60 kg"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                  Nationality
                </label>
                <input
                  type="text"
                  value={nationality}
                  onChange={(e) => setNationality(e.target.value)}
                  placeholder="e.g., Kenyan"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., +254 7XX XXX XXX"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold uppercase text-slate-500 mb-1 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" />
                  Alternate Phone Number
                </label>
                <input
                  type="tel"
                  value={altPhone}
                  onChange={(e) => setAltPhone(e.target.value)}
                  placeholder="Second / backup phone number"
                  className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                />
              </div>
            </div>

            {isMinor && (
              <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/80 space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Age Below 18 — Guardian Details Required
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                      Guardian Name
                    </label>
                    <input
                      type="text"
                      value={guardianName}
                      onChange={(e) => setGuardianName(e.target.value)}
                      placeholder="Parent or guardian full name"
                      className="w-full bg-white border-2 border-amber-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                      Guardian Phone / Contact
                    </label>
                    <input
                      type="text"
                      value={guardianContact}
                      onChange={(e) => setGuardianContact(e.target.value)}
                      placeholder="Guardian phone number"
                      className="w-full bg-white border-2 border-amber-200 rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:border-emerald-700"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-gradient-to-r from-emerald-800 via-green-800 to-teal-900 hover:from-emerald-600 hover:to-teal-700 text-white text-sm font-extrabold shadow transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Personal Profile
            </button>
          </form>
        </section>

        <section className="bg-white rounded-2xl shadow-[0_14px_35px_rgba(0,0,0,0.25)] p-6 border border-white/70">
          <h2 className="text-lg font-black text-slate-900 mb-3">
            Saved Personal Profiles
          </h2>

          {profiles.length === 0 ? (
            <p className="text-xs font-semibold text-slate-500">
              No personal profile entries saved yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b-2 border-emerald-100 text-[11px] font-extrabold uppercase text-slate-500">
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Nickname / Username</th>
                    <th className="py-2.5 px-3">Age</th>
                    <th className="py-2.5 px-3">DOB</th>
                    <th className="py-2.5 px-3">Weight</th>
                    <th className="py-2.5 px-3">Nationality</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3">Alt Phone</th>
                    <th className="py-2.5 px-3">Guardian</th>
                    <th className="py-2.5 px-3">Date Saved</th>
                  </tr>
                </thead>
                <tbody>
                  {profiles.map((row) => (
                    <tr
                      key={row.id}
                      className="bg-emerald-50/60 border-b border-emerald-100 font-bold text-slate-800"
                    >
                      <td className="py-3 px-3">{row.fullName || '—'}</td>
                      <td className="py-3 px-3">{row.username || '—'}</td>
                      <td className="py-3 px-3">{row.age || '—'}</td>
                      <td className="py-3 px-3 whitespace-nowrap">{row.dob || '—'}</td>
                      <td className="py-3 px-3">{row.weight || '—'}</td>
                      <td className="py-3 px-3">{row.nationality || '—'}</td>
                      <td className="py-3 px-3 whitespace-nowrap">{row.phone || '—'}</td>
                      <td className="py-3 px-3 whitespace-nowrap">{row.altPhone || '—'}</td>
                      <td className="py-3 px-3">{row.guardian || '—'}</td>
                      <td className="py-3 px-3 text-emerald-900 whitespace-nowrap">
                        {formatSavedDate(row.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}