# MedRemind! — CareLink Health

A modern, family-centered health companion web application built to help patients, parents, and caregivers track daily medications, vital signs, medical history, and emergency care details in one secure, real-time hub.

🔗 **Live Demo:** [https://medremind-carelink-hfgi.vercel.app/](https://medremind-carelink-hfgi.vercel.app/)

---

## Why MedRemind! — CareLink Health?

Patients and caregivers often rely on scattered paper notes, memory, and disconnected records to track daily medications and vitals—leading to missed doses and dangerous information gaps during clinic visits or emergencies.

Unlike national hospital-facing systems (such as **Taifa Care / SHA**, which manage insurance claims, hospital billing, and facility-level records), **CareLink** fills the **daily gap between hospital visits**: active home medication scheduling, visual missed-dose tracking, family-friendly profiles, and emergency-ready summaries.

---

## Key Features

### 🔐 Authentication & Protected Access
* **Sign In & Sign Up:** Email and password authentication powered by **Firebase Authentication**.
* **Protected Routes:** Unauthenticated visitors are redirected to Sign In and cannot access private health pages.
* **Per-User Data Isolation:** All records—medications, vitals, medical history, and profile data—are scoped under each user's unique Firebase UID in **Cloud Firestore** (`users/{userId}/...`).
* **One-Click Log Out:** Safely clears the authenticated session from the sidebar or header.

### 💊 Medication Schedule & Adherence Dashboard
* **Daily Adherence Snapshot:** Real-time summary cards displaying **Doses Taken (Today)**, **Upcoming Doses (Today)**, and **Missed Doses (Last 7 days)**.
* **Add Medication Form:** Schedule daily doses with dosage, time, and start/end dates.
* **Auto-Calculate End Date Helper:** Enter **Total Tablets** and **Times / Day** to automatically calculate when a prescription course ends via `medicationSchedule.js`.
* **Interactive Daily Grouping:** Medications grouped by day with clickable dose pills and one-tap **Mark Taken** status tracking persisted in real time.

### 📅 Dose Calendar
* **Monthly Overview:** Visual calendar view of daily medication schedules across dates.
* **Missed-Dose Alerts:** Red alert badges (e.g., **`1M`**) immediately highlight days with missed doses.
* **Drugs & Dose Times Panel:** Side panel displaying each medication's status (**MISSED**, **UPCOMING**, **TAKEN**) and color-coded dose pills (e.g., `11:00 AM`, `7:00 PM`, `3:00 AM`).
* **Drill-Down Day View:** Click any date to open its dedicated sub-window with calculated dose times, missed-dose alerts, and day notes.

### 🩺 Vitals Log & Real-Time Feed
* Track **Blood Pressure**, **Heart Rate**, **Blood Glucose**, **Oxygen Saturation (SpO2)**, and **Temperature**.
* Top metric cards highlight the latest reading at a glance, backed by a **Chronological Vitals Feed** with timestamps.

### 📂 Medical History Vault
* Permanent digital vault to store past diagnoses, conditions, allergies, lab tests, and procedures—organized and ready during clinic visits or emergencies.

### 👤 Personal Details (Family-Centered Profile)
* **Nicknames / Usernames:** Personalize profiles so family members and dependents are easy to recognize.
* **Auto Age Calculation:** Automatically computes age from **Date of Birth (DOB)**.
* **Under-18 Guardian Contact Logic:** Ensures guardian contact information is captured for minors without their own contact details so a responsible caregiver can always be reached.

### 🚨 Care Profile (Clinical & Emergency Readiness)
* Stores critical emergency details in one place: **Blood Group**, **Known Drug / Food Allergies**, **Emergency Contact Name & Number**, and **Clinic / Care Notes**.

### 🖨️ Printable Clinical Summary
* One-click print-ready clinical report that compiles the patient's profile, emergency/guardian contact, blood group, allergies, active medications, latest vitals, and medical history into a clean sheet ready to hand to a doctor, nurse, or first responder.

---

## Tech Stack

* **Frontend:** React, Vite, Tailwind CSS, React Router DOM
* **Backend & Database:** Firebase Authentication, Cloud Firestore
* **Deployment:** Vercel (with SPA routing via `vercel.json` and continuous GitHub deployment)

---

## Project Structure

```text
CARELINK/
├── src/
│   ├── components/       # ProtectedRoute and shared UI components
│   ├── context/          # AuthContext (Firebase auth state)
│   ├── Pages/            # App pages
│   │   ├── AccountProfile.jsx
│   │   ├── CareProfile.jsx
│   │   ├── Dashboard.jsx
│   │   ├── DoseCalendar.jsx
│   │   ├── Login.jsx
│   │   ├── MedicalHistory.jsx
│   │   ├── Register.jsx
│   │   └── Vitals.jsx
│   ├── Services/         # Firebase / data service helpers
│   ├── utils/            # medicationSchedule.js (dose & date helpers)
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
└── vercel.json           # SPA rewrite rules to prevent 404 on refresh
