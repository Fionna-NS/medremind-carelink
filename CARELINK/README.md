# MedRemind! — CareLink Health

A modern, family-centered health companion web application built to help patients, caregivers, and families track daily medications, vital signs, medical history, and emergency care details in one secure, real-time hub.

🔗 **Live Demo:** [https://medremind-carelink-hfgi.vercel.app/](https://medremind-carelink-hfgi.vercel.app/)

---

## Key Features

### 🔐 Authentication & Data Security
* **Sign In & Sign Up:** Email and password authentication powered by **Firebase Authentication**.
* **Protected Routes:** Unauthenticated visitors are redirected to Sign In and cannot access private health pages.
* **Per-User Data Isolation:** Every user's medications, vitals, history, and profile records are scoped to their unique Firebase UID in **Cloud Firestore**.

### 💊 Medication Schedule & Adherence Dashboard
* **Daily Adherence Snapshot:** Summary cards displaying **Doses Taken (Today)**, **Upcoming Doses (Today)**, and **Missed Doses (Last 7 days)**.
* **Add Medication Form:** Schedule daily doses with dosage, time, start/end dates, and an optional **Auto-Calculate End Date** helper (*Total Tablets* and *Times / Day*).
* **Interactive Daily Grouping:** Medications grouped by day with clickable dose pills and one-tap **Mark Taken** status tracking persisted in real time.

### 📅 Dose Calendar
* Visual calendar view of daily medication schedules and adherence status across dates.

### 🩺 Vitals Log & Real-Time Feed
* Track **Blood Pressure**, **Heart Rate**, **Blood Glucose**, **Oxygen Saturation (SpO2)**, and **Temperature**.
* Top metric cards highlight the latest reading at a glance, backed by a **Chronological Vitals Feed** with timestamps.

### 📂 Medical History Vault
* Permanent digital vault to store past diagnoses, conditions, allergies, lab tests, and procedures—organized and accessible during clinic visits or emergencies.

### 👤 Personal Details (Family-Centered Profile)
* **Nicknames / Usernames:** Personalize profiles so family members and dependents are easy to recognize.
* **Auto Age Calculation:** Automatically computes user age from **Date of Birth (DOB)**.
* **Under-18 Guardian Logic:** Ensures guardian contact information is captured for minors without their own contact details so a responsible caregiver can always be reached.

### 🚨 Care Profile (Clinical & Emergency Readiness)
* Stores critical emergency details in one place: **Blood Group**, **Known Drug / Food Allergies**, **Emergency Contact Name & Number**, and **Clinic / Care Notes**.

### 🖨️ Printable Clinical Summary
* One-click print-ready clinical report that compiles the patient's profile, emergency/guardian contact, blood group, allergies, active medications, latest vitals, and medical history for doctors, nurses, or first responders.

---

## Tech Stack

* **Frontend:** React, Vite, Tailwind CSS, React Router DOM
* **Backend & Database:** Firebase Authentication, Cloud Firestore
* **Deployment:** Vercel (with SPA routing and continuous GitHub deployment)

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
└── package.json
