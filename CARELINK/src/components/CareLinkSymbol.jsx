export default function CareLinkSymbol() {
  return (
    <div className="group relative flex items-center justify-center w-11 h-11 select-none">
      <style>{`
        @keyframes ecg-flow {
          0% { stroke-dashoffset: 48; }
          50% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -48; }
        }
        .animate-ecg {
          stroke-dasharray: 24 24;
          animation: ecg-flow 2.8s ease-in-out infinite;
        }
      `}</style>

      {/* Soft outer ambient glow */}
      <span
        aria-hidden="true"
        className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-emerald-400 via-green-500 to-teal-300 opacity-50 blur-md group-hover:opacity-80 transition-opacity duration-300"
      />

      {/* Subtle expanding pulse ring */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-2xl border border-emerald-300/50 animate-ping"
        style={{ animationDuration: '3s' }}
      />

      {/* Main Logo Shield / Squircle Emblem */}
      <div className="relative flex items-center justify-center w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-600 via-green-800 to-teal-950 shadow-[0_6px_20px_rgba(16,185,129,0.45)] ring-2 ring-white/40 transition-transform duration-300 group-hover:scale-105">
        <svg
          viewBox="0 0 36 36"
          className="w-7 h-7"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Interlocking Care Link Ring */}
          <rect
            x="4"
            y="4"
            width="28"
            height="28"
            rx="8"
            stroke="url(#logoRim)"
            strokeWidth="1.8"
            strokeOpacity="0.85"
          />

          {/* Subtle Medical Cross Backdrop */}
          <path
            d="M18 9.5V26.5M9.5 18H26.5"
            stroke="#ffffff"
            strokeOpacity="0.25"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Live Animated ECG Heartbeat Line */}
          <path
            d="M6.5 18.5H12L14.5 12.5L18 24.5L21 15L23 18.5H29.5"
            stroke="#ffffff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-ecg"
          />

          {/* Accent Spark Dot */}
          <circle cx="27.5" cy="9.5" r="2" fill="#a7f3d0" />

          <defs>
            <linearGradient id="logoRim" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#6ee7b7" />
              <stop offset="0.5" stopColor="#ffffff" />
              <stop offset="1" stopColor="#5eead4" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}