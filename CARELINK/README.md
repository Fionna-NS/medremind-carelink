# CareLink

CareLink helps users keep track of medication schedules, vitals, and medical history in one app. Allowing them a good follow up on their health without losing important data between visits in different hospitals or with new doctors.

## What Users Can Do
- Track medication reminders, dosages, and dose statuses (Upcoming, Taken, Missed).
- Track and store vitals and medical history data.

## Built With
- React
- Vite
- Tailwind CSS (`@tailwindcss/vite`)
- Firebase (Authentication & Cloud Firestore)

## Project Structure
- `CARELINK/` — Contains the Vite app source code (`src/`), `index.html`, `vite.config.js`, `package.json`, and local `.env` file.
- Root repository folder — Holds repository-level files such as `.gitignore` and top-level docs.

## Prerequisites

- [Node.js](https://nodejs.org/) (includes `npm`)
- A Firebase project with Authentication / Firestore enabled and your web app config values

## How to Run Locally
1. Clone the repository and open the project folder in your terminal or VS Code.

2. Go into the `CARELINK` folder (where `package.json` is located):(cd CARELINK)

3. Install dependencies:(npm install)If @tailwindcss/vite or firebase is not installed automatically during setup, install them explicitly inside CARELINK:(npm install @tailwindcss/vite firebase)

4. Create your local .env file inside CARELINK

5. Start the app preview (`npm run dev`).

6. Open the link shown in the terminal in your browser