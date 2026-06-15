import { useEffect, useState } from "react";

export default function UnderConstruction() {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 500);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="bg-white border border-gray-200 rounded-2xl p-10 max-w-md w-full text-center shadow-sm">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 bg-amber-50 text-amber-800 text-xs font-medium px-4 py-1.5 rounded-full mb-8 animate-bounce">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
          WORK IN PROGRESS
        </div>

        {/* Gears SVG */}
        <div className="flex justify-center mb-8">
          <svg
            width="96"
            height="96"
            viewBox="0 0 96 96"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Large gear */}
            <g
              style={{
                transformOrigin: "38px 38px",
                animation: "spin 4s linear infinite",
              }}
            >
              <circle cx="38" cy="38" r="14" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
              <circle cx="38" cy="38" r="5" fill="#7C3AED" />
              <rect x="35" y="18" width="6" height="8" rx="2" fill="#7C3AED" />
              <rect x="35" y="52" width="6" height="8" rx="2" fill="#7C3AED" />
              <rect x="18" y="35" width="8" height="6" rx="2" fill="#7C3AED" />
              <rect x="52" y="35" width="8" height="6" rx="2" fill="#7C3AED" />
              <rect x="22.7" y="22.7" width="6" height="8" rx="2" fill="#7C3AED" transform="rotate(45 25.7 26.7)" />
              <rect x="51" y="22.7" width="6" height="8" rx="2" fill="#7C3AED" transform="rotate(-45 54 26.7)" />
              <rect x="22.7" y="51" width="6" height="8" rx="2" fill="#7C3AED" transform="rotate(-45 25.7 55)" />
              <rect x="51" y="51" width="6" height="8" rx="2" fill="#7C3AED" transform="rotate(45 54 55)" />
            </g>

            {/* Small gear (reverse) */}
            <g
              style={{
                transformOrigin: "66px 62px",
                animation: "spin 4s linear infinite reverse",
              }}
            >
              <circle cx="66" cy="62" r="10" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2" />
              <circle cx="66" cy="62" r="4" fill="#0F766E" />
              <rect x="63.5" y="46" width="5" height="7" rx="2" fill="#0F766E" />
              <rect x="63.5" y="69" width="5" height="7" rx="2" fill="#0F766E" />
              <rect x="50" y="59.5" width="7" height="5" rx="2" fill="#0F766E" />
              <rect x="73" y="59.5" width="7" height="5" rx="2" fill="#0F766E" />
            </g>

            <style>{`
              @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
              }
            `}</style>
          </svg>
        </div>

        {/* Heading */}
        <h1 className="text-2xl font-semibold text-gray-900 mb-3">
          This page is under construction
        </h1>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          We're busy building something great here. Check back soon — it won't be long.
        </p>

        {/* Blinking dots */}
        <div className="flex justify-center gap-1.5 mb-8">
          <span className="w-2 h-2 rounded-full bg-violet-600 animate-[blink_1.4s_ease-in-out_infinite]" />
          <span className="w-2 h-2 rounded-full bg-violet-400 animate-[blink_1.4s_ease-in-out_0.2s_infinite]" />
          <span className="w-2 h-2 rounded-full bg-violet-200 animate-[blink_1.4s_ease-in-out_0.4s_infinite]" />
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-sm px-5 py-2.5 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
          >
            ← Go home
          </a>
          <a
            href="mailto:hello@yoursite.com"
            className="inline-flex items-center gap-2 text-sm px-5 py-2.5 rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition-colors"
          >
            Contact us
          </a>
        </div>

      </div>

      {/* Tailwind keyframes (add to your global CSS or tailwind.config) */}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.2; }
        }
      `}</style>
    </div>
  );
}