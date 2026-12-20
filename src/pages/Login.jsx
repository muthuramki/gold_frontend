// src/pages/Login.jsx — sign in, forgot password (email OTP) and new-customer registration.
import { useEffect, useState } from "react";
import { FiEye, FiEyeOff, FiAlertCircle, FiCheckCircle, FiArrowLeft } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login as loginAction, setUser } from "../store/slices/authSlice";
import { getRoleHomePath } from "../utils/roleUtils";
import { apiError } from "../utils/format";
import { fetchMe, forgotPassword, getPublicShops, loginWithPassword, registerCustomer, resetPassword } from "../services/authPublic";

const LABEL = "block text-[#8a7d5a] text-xs uppercase tracking-wide mb-2";
const INPUT_CLS =
  "w-full bg-[#1e1c14] border border-[#3a3320] rounded-xl px-4 py-3 text-[#f0e8cc] text-sm placeholder-[#4a4030] outline-none focus:border-[#c9922a]";
const PRIMARY_BTN =
  "w-full py-3 rounded-xl font-medium text-[#1a1000] bg-linear-to-r from-[#b8831e] to-[#e8b840] hover:opacity-90 active:scale-95 transition-all disabled:opacity-60";
const LINK_BTN = "text-[#c9922a] hover:text-[#f0c95a] text-sm font-medium";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Alert({ tone = "error", children }) {
  if (!children) return null;
  const ok = tone === "success";
  return (
    <div className={`flex items-start gap-2 mb-5 px-4 py-3 rounded-lg border ${ok ? "bg-[#12241a] border-[#2a6b45]" : "bg-[#2a1414] border-[#6b2a2a]"}`}>
      {ok ? <FiCheckCircle className="text-[#8fd6a8] mt-0.5 shrink-0" size={15} /> : <FiAlertCircle className="text-[#f09595] mt-0.5 shrink-0" size={15} />}
      <p className={`text-sm ${ok ? "text-[#8fd6a8]" : "text-[#f09595]"}`}>{children}</p>
    </div>
  );
}

function TextField({ label, error, required, ...props }) {
  return (
    <div className="mb-5">
      <label className={LABEL}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input {...props} className={INPUT_CLS} />
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function PasswordField({ label, value, onChange, error, placeholder, autoComplete = "current-password", required = true }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mb-5">
      <label className={LABEL}>
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <div className="relative">
        <input
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className={`${INPUT_CLS} pr-10`}
        />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5040]" aria-label={show ? "Hide password" : "Show password"}>
          {show ? <FiEye size={16} /> : <FiEyeOff size={16} />}
        </button>
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

/** Store tokens, load /auth/me and go to the role's home page. Returns an error string or "". */
async function startSession({ access_token, refresh_token, email, dispatch, navigate }) {
  localStorage.setItem("access_token", access_token);
  localStorage.setItem("refresh_token", refresh_token);
  dispatch(loginAction({ user: { email }, access_token, refresh_token }));

  const userData = await fetchMe(access_token);
  const homePath = getRoleHomePath(userData);
  if (homePath === "/login") {
    ["access_token", "refresh_token", "user"].forEach((k) => localStorage.removeItem(k));
    return "Access denied. You do not have permission to access this portal.";
  }
  dispatch(setUser(userData));
  localStorage.setItem("user", JSON.stringify(userData));
  navigate(homePath, { replace: true });
  return "";
}

// ---------------------------------------------------------------- sign in
function SignInForm({ initialEmail, notice, onForgot, onRegister }) {
  const [email, setEmail] = useState(initialEmail || "");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const v = {};
    if (!email.trim()) v.email = "Email is required.";
    if (!password) v.password = "Password is required.";
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      setLoading(true);
      const res = await loginWithPassword(email.trim(), password);
      const msg = await startSession({ ...res, email: email.trim(), dispatch, navigate });
      if (msg) setError(msg);
    } catch (err) {
      setError(apiError(err, "Login failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1 className="text-[#f5f0e8] text-2xl font-medium mb-1">Welcome back</h1>
      <p className="text-[#6b6454] text-sm mb-8">Sign in to your account to continue</p>
      <Alert tone="success">{notice}</Alert>
      <Alert>{error}</Alert>
      <TextField
        label="Email"
        required
        type="email"
        autoComplete="username"
        value={email}
        onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: "" })); setError(""); }}
        placeholder="you@example.com"
        error={errors.email}
      />
      <PasswordField
        label="Password"
        value={password}
        onChange={(e) => { setPassword(e.target.value); setErrors((p) => ({ ...p, password: "" })); setError(""); }}
        placeholder="Enter your password"
        error={errors.password}
      />
      <div className="flex justify-end -mt-3 mb-6">
        <button type="button" onClick={() => onForgot(email.trim())} className={LINK_BTN}>Forgot password?</button>
      </div>
      <button type="submit" disabled={loading} className={PRIMARY_BTN}>{loading ? "Signing in…" : "Sign in"}</button>
      <p className="text-center text-[#6b6454] text-sm mt-6">
        New customer? <button type="button" onClick={onRegister} className={LINK_BTN}>Register</button>
      </p>
    </form>
  );
}

// ---------------------------------------------------------------- forgot / reset password
function ForgotPasswordForm({ initialEmail, onBack, onDone }) {
  const [step, setStep] = useState("email"); // email -> reset
  const [email, setEmail] = useState(initialEmail || "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e?.preventDefault();
    setError("");
    if (!EMAIL_RE.test(email.trim())) {
      setErrors({ email: "Enter a valid email address." });
      return;
    }
    setErrors({});
    try {
      setLoading(true);
      const res = await forgotPassword(email.trim().toLowerCase());
      setInfo(res?.message || "If an account exists for this email, an OTP has been sent.");
      setStep("reset");
    } catch (err) {
      setError(apiError(err, "Could not send the OTP. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setError("");
    const v = {};
    if (!/^\d{6}$/.test(otp.trim())) v.otp = "Enter the 6 digit OTP from your email.";
    if (password.length < 6) v.password = "Password must be at least 6 characters.";
    if (confirm !== password) v.confirm = "Passwords do not match.";
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      setLoading(true);
      const res = await resetPassword({ email: email.trim().toLowerCase(), otp: otp.trim(), new_password: password });
      onDone(email.trim(), res?.message || "Password reset successful. Please sign in with your new password.");
    } catch (err) {
      setError(apiError(err, "Could not reset the password."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button type="button" onClick={onBack} className="flex items-center gap-1 text-[#8a7d5a] hover:text-[#f0c95a] text-xs mb-6">
        <FiArrowLeft size={14} /> Back to sign in
      </button>
      <h1 className="text-[#f5f0e8] text-2xl font-medium mb-1">Reset password</h1>
      <p className="text-[#6b6454] text-sm mb-8">
        {step === "email" ? "We will email you a 6 digit OTP to reset your password." : `Enter the OTP sent to ${email.trim()} and choose a new password.`}
      </p>
      <Alert tone="success">{step === "reset" ? info : ""}</Alert>
      <Alert>{error}</Alert>
      {step === "email" ? (
        <form onSubmit={sendOtp} noValidate>
          <TextField
            label="Email"
            required
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setErrors({}); setError(""); }}
            placeholder="you@example.com"
            error={errors.email}
          />
          <button type="submit" disabled={loading} className={PRIMARY_BTN}>{loading ? "Sending OTP…" : "Send OTP"}</button>
        </form>
      ) : (
        <form onSubmit={reset} noValidate>
          <TextField
            label="OTP"
            required
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => { setOtp(e.target.value.replace(/\D/g, "")); setErrors((p) => ({ ...p, otp: "" })); }}
            placeholder="6 digit code"
            error={errors.otp}
          />
          <PasswordField label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" error={errors.password} />
          <PasswordField label="Confirm new password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter the new password" error={errors.confirm} />
          <button type="submit" disabled={loading} className={PRIMARY_BTN}>{loading ? "Resetting…" : "Reset password"}</button>
          <div className="flex justify-between mt-5">
            <button type="button" onClick={() => { setStep("email"); setOtp(""); setError(""); }} className={LINK_BTN}>Change email</button>
            <button type="button" onClick={sendOtp} disabled={loading} className={LINK_BTN}>Resend OTP</button>
          </div>
        </form>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- new customer
function RegisterForm({ onBack }) {
  const [shops, setShops] = useState([]);
  const [shopsState, setShopsState] = useState({ loading: true, error: "" });
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", password: "", confirm: "", shop_id: "", branch_id: "" });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    let alive = true;
    getPublicShops()
      .then((list) => {
        if (!alive) return;
        setShops(list);
        setShopsState({ loading: false, error: "" });
        if (list.length === 1) setForm((f) => ({ ...f, shop_id: String(list[0].shop_id) }));
      })
      .catch((err) => alive && setShopsState({ loading: false, error: apiError(err, "Could not load shops") }));
    return () => { alive = false; };
  }, []);

  const shop = shops.find((s) => String(s.shop_id) === form.shop_id);
  const set = (key) => (e) => {
    const value = key === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value;
    setForm((f) => ({ ...f, [key]: value, ...(key === "shop_id" ? { branch_id: "" } : {}) }));
    setErrors((p) => ({ ...p, [key]: "" }));
    setError("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const v = {};
    if (form.full_name.trim().length < 2) v.full_name = "Enter your full name.";
    if (!EMAIL_RE.test(form.email.trim())) v.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(form.phone)) v.phone = "Enter a valid 10 digit mobile number.";
    if (form.password.length < 6) v.password = "Password must be at least 6 characters.";
    if (form.confirm !== form.password) v.confirm = "Passwords do not match.";
    if (shops.length > 0 && !form.shop_id) v.shop_id = "Choose your jewellery shop.";
    setErrors(v);
    if (Object.keys(v).length) return;
    try {
      setLoading(true);
      const email = form.email.trim().toLowerCase();
      const res = await registerCustomer({
        full_name: form.full_name.trim(),
        email,
        phone: form.phone,
        password: form.password,
        shop_id: form.shop_id ? Number(form.shop_id) : undefined,
        branch_id: form.branch_id ? Number(form.branch_id) : undefined,
      });
      const msg = await startSession({ ...res, email, dispatch, navigate });
      if (msg) setError(msg);
    } catch (err) {
      setError(apiError(err, "Registration failed. Please try again."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <button type="button" onClick={onBack} className="flex items-center gap-1 text-[#8a7d5a] hover:text-[#f0c95a] text-xs mb-6">
        <FiArrowLeft size={14} /> Back to sign in
      </button>
      <h1 className="text-[#f5f0e8] text-2xl font-medium mb-1">Create your account</h1>
      <p className="text-[#6b6454] text-sm mb-8">Browse jewellery at today's rate, reserve for pickup and join savings schemes.</p>
      <Alert>{error || shopsState.error}</Alert>
      <TextField label="Full name" required autoComplete="name" value={form.full_name} onChange={set("full_name")} placeholder="Your name" error={errors.full_name} />
      <TextField label="Email" required type="email" autoComplete="email" value={form.email} onChange={set("email")} placeholder="you@example.com" error={errors.email} />
      <TextField label="Mobile number" required inputMode="numeric" autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="10 digit mobile number" error={errors.phone} />
      <div className="mb-5">
        <label className={LABEL}>Jewellery shop <span className="text-red-500">*</span></label>
        <select value={form.shop_id} onChange={set("shop_id")} disabled={shopsState.loading} className={INPUT_CLS}>
          <option value="">{shopsState.loading ? "Loading shops…" : "Select shop"}</option>
          {shops.map((s) => (
            <option key={s.shop_id} value={s.shop_id}>{s.name}{s.city ? ` — ${s.city}` : ""}</option>
          ))}
        </select>
        {errors.shop_id && <p className="text-xs text-red-500 mt-1">{errors.shop_id}</p>}
      </div>
      {shop && shop.branches?.length > 0 && (
        <div className="mb-5">
          <label className={LABEL}>Preferred branch</label>
          <select value={form.branch_id} onChange={set("branch_id")} className={INPUT_CLS}>
            <option value="">Main branch</option>
            {shop.branches.map((b) => (
              <option key={b.branch_id} value={b.branch_id}>{b.name}{b.address ? ` — ${b.address}` : ""}</option>
            ))}
          </select>
        </div>
      )}
      <PasswordField label="Password" autoComplete="new-password" value={form.password} onChange={set("password")} placeholder="At least 6 characters" error={errors.password} />
      <PasswordField label="Confirm password" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} placeholder="Re-enter the password" error={errors.confirm} />
      <button type="submit" disabled={loading} className={PRIMARY_BTN}>{loading ? "Creating account…" : "Register & sign in"}</button>
      <p className="text-center text-[#6b6454] text-sm mt-6">
        Already have an account? <button type="button" onClick={onBack} className={LINK_BTN}>Sign in</button>
      </p>
    </form>
  );
}

export default function Login() {
  const [mode, setMode] = useState("login"); // login | forgot | register
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-8">
      <div className="w-full max-w-md bg-[#161616] border border-[#2e2a1e] rounded-2xl p-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-[#c9922a] to-[#f0c95a] flex items-center justify-center text-xl">🪙</div>
          <div>
            <p className="text-[#f0c95a] font-medium text-lg">GoldSaver</p>
            <p className="text-[#7a6a3a] text-xs">Enterprise Management</p>
          </div>
        </div>
        <div className="border-t border-[#2e2a1e] mb-8" />

        {mode === "forgot" ? (
          <ForgotPasswordForm
            initialEmail={email}
            onBack={() => setMode("login")}
            onDone={(resetEmail, message) => { setEmail(resetEmail); setNotice(message); setMode("login"); }}
          />
        ) : mode === "register" ? (
          <RegisterForm onBack={() => setMode("login")} />
        ) : (
          <SignInForm
            key={email}
            initialEmail={email}
            notice={notice}
            onForgot={(typed) => { setEmail(typed); setNotice(""); setMode("forgot"); }}
            onRegister={() => { setNotice(""); setMode("register"); }}
          />
        )}

        <p className="text-center text-[#4a4030] text-xs mt-6">GoldSaver Enterprise © 2026 · v2.1.0</p>
      </div>
    </div>
  );
}
