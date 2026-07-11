// SetManagerPassword.jsx
// Page opened from the "Welcome" email link sent to a newly added branch manager.
// URL is expected to carry the manager's email + branch name + a setup token, e.g:
//   /set-password?token=abc123&email=manager@example.com&branch=Adyar%20Branch
// Wire the query-param reading to your router (react-router's useSearchParams, etc).

import { useState, useMemo } from "react";

const LockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#C9963A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="10" rx="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = ({ open }) =>
  open ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.6 20.6 0 0 1 5.06-6.06M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a20.6 20.6 0 0 1-3.22 4.44M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const GoldShopMark = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#C9963A" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2l2.5 4.8L20 8l-4 4.2.9 5.8L12 15.8 7.1 18l.9-5.8L4 8l5.5-1.2L12 2z" />
  </svg>
);

const RULES = [
  { key: "len", label: "At least 8 characters", test: (v) => v.length >= 8 },
  { key: "case", label: "Upper & lower case letters", test: (v) => /[a-z]/.test(v) && /[A-Z]/.test(v) },
  { key: "num", label: "At least one number", test: (v) => /\d/.test(v) },
];

export default function SetManagerPassword() {
  // In production, read these from the URL / router instead of hardcoding.
  const managerEmail = "manager@example.com";
  const branchName = "Adyar Branch";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const passedRules = useMemo(() => RULES.map((r) => r.test(password)), [password]);
  const allRulesPass = passedRules.every(Boolean);
  const matches = confirm.length > 0 && confirm === password;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!allRulesPass) {
      setError("Please meet all password requirements below.");
      return;
    }
    if (!matches) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      // TODO: replace with your real API call, e.g.
      // await fetch("/api/branch-managers/activate", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ token, password }),
      // });
      await new Promise((res) => setTimeout(res, 900));
      setDone(true);
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F0] font-sans px-4">
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm px-8 py-10 max-w-sm w-full text-center">
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto mb-5">
            <span className="text-amber-500">
              <CheckIcon />
            </span>
          </div>
          <h1 className="text-[17px] font-extrabold text-stone-800 mb-1.5">Password set successfully</h1>
          <p className="text-[12.5px] text-stone-500 leading-relaxed mb-6">
            Your account for <span className="font-semibold text-stone-700">{branchName}</span> is now active. You can sign in as the branch admin.
          </p>
          <button className="w-full py-2.5 bg-[#C9963A] hover:bg-amber-600 text-white text-[13px] font-bold rounded-xl transition-colors">
            Go to Sign In
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF7F0] font-sans px-4 py-10">
      <div className="max-w-[420px] w-full">

        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-white border border-stone-100 shadow-sm flex items-center justify-center mb-3">
            <GoldShopMark />
          </div>
          <h1 className="text-[19px] font-extrabold text-stone-800 text-center leading-tight">Welcome to Sri Lakshmi Gold Shop</h1>
          <p className="text-[12.5px] text-stone-400 text-center mt-1">You've been added as the branch admin</p>
        </div>

        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm px-7 py-7">

          <div className="rounded-xl bg-[#FDFAF4] border border-[#E8DFC8] px-4 py-3 mb-6">
            <p className="text-[11px] text-stone-400 mb-0.5">Branch</p>
            <p className="text-[13px] font-bold text-stone-800 mb-2">{branchName}</p>
            <p className="text-[11px] text-stone-400 mb-0.5">Account email</p>
            <p className="text-[13px] font-semibold text-stone-600">{managerEmail}</p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-[12px] font-medium text-stone-500 mb-1.5">Create Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2">
                  <LockIcon />
                </span>
                <input
                  type={showPw ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter a new password"
                  className="w-full border border-stone-200 rounded-lg pl-9 pr-9 py-[10px] text-[13px] text-stone-700 placeholder-stone-300 bg-white outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-100 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  tabIndex={-1}
                >
                  <EyeIcon open={showPw} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-stone-500 mb-1.5">Confirm Password</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2">
                  <LockIcon />
                </span>
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Re-enter the password"
                  className={`w-full border rounded-lg pl-9 pr-9 py-[10px] text-[13px] text-stone-700 placeholder-stone-300 bg-white outline-none focus:ring-1 transition
                    ${confirm.length > 0 && !matches ? "border-red-300 focus:border-red-400 focus:ring-red-100" : "border-stone-200 focus:border-amber-400 focus:ring-amber-100"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  tabIndex={-1}
                >
                  <EyeIcon open={showConfirm} />
                </button>
              </div>
              {confirm.length > 0 && !matches && (
                <p className="text-[11px] text-red-500 mt-1.5">Passwords don't match</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5 mt-1">
              {RULES.map((r, i) => (
                <div key={r.key} className="flex items-center gap-2">
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors
                      ${passedRules[i] ? "bg-[#C9963A] text-white" : "bg-stone-100 text-stone-300"}`}
                  >
                    <CheckIcon />
                  </span>
                  <span className={`text-[11.5px] transition-colors ${passedRules[i] ? "text-stone-600" : "text-stone-400"}`}>
                    {r.label}
                  </span>
                </div>
              ))}
            </div>

            {error && (
              <p className="text-[11.5px] text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-2 py-2.5 bg-[#C9963A] hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed text-white text-[13px] font-bold rounded-xl transition-colors"
            >
              {submitting ? "Setting up your account..." : "Set Password & Activate Account"}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-stone-400 mt-5">
          Trouble activating? Contact your shop owner for a new link.
        </p>
      </div>
    </div>
  );
}