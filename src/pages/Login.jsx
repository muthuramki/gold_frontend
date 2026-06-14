// src/pages/Login.jsx
import { useState } from "react";
import { FiEye, FiEyeOff, FiAlertCircle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../services/api";
import { login as loginAction, setUser } from "../store/slices/authSlice";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setemail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const validate = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "email number is required.";
    if (!password) newErrors.password = "Password is required.";
    return newErrors;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setApiError("");

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    try {
      setLoading(true);

      // ── Step 1: Login → get tokens ──────────────────────────
      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const loginRes = await api.post("/api/v1/auth/login", formData, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const { access_token, refresh_token } = loginRes.data;

      localStorage.setItem("access_token", access_token);
      localStorage.setItem("refresh_token", refresh_token);

      dispatch(loginAction({ user: { email }, access_token, refresh_token }));

      // ── Step 2: Get user profile ────────────────────────────
      const meRes = await api.get("/api/v1/auth/me", {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      const userData = meRes.data.data;
      dispatch(setUser(userData));
      localStorage.setItem("user", JSON.stringify(userData));

      // ── Step 3: Role-based redirect ─────────────────────────
      const roles = userData?.roles ?? [];
      const roleNames = roles.map((r) => r.name?.toUpperCase());

      if (roleNames.includes("SUPER_ADMIN")) {
        navigate("/dashboard");
      } else if (roleNames.includes("BRANCH_ADMIN")) {
        navigate("/branch_dashboard"); 
      } else {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        setApiError(
          "Access denied. You do not have permission to access this portal.",
        );
      }
    } catch (err) {
      console.error(err);
      setApiError(
        err.response?.data?.detail || "Login failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] flex items-center justify-center p-8">
      <div className="w-full max-w-md bg-[#161616] border border-[#2e2a1e] rounded-2xl p-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-[#c9922a] to-[#f0c95a] flex items-center justify-center text-xl">
            🪙
          </div>
          <div>
            <p className="text-[#f0c95a] font-medium text-lg">GoldSaver</p>
            <p className="text-[#7a6a3a] text-xs">Enterprise Management</p>
          </div>
        </div>

        <div className="border-t border-[#2e2a1e] mb-8" />

        <h1 className="text-[#f5f0e8] text-2xl font-medium mb-1">
          Welcome back
        </h1>
        <p className="text-[#6b6454] text-sm mb-8">
          Sign in to your account to continue
        </p>

        {/* API Error */}
        {apiError && (
          <div className="flex items-start gap-2 mb-5 px-4 py-3 rounded-lg bg-[#2a1414] border border-[#6b2a2a]">
            <FiAlertCircle
              className="text-[#f09595] mt-0.5 shrink-0"
              size={15}
            />
            <p className="text-[#f09595] text-sm">{apiError}</p>
          </div>
        )}

        {/* Email */}
        <div className="mb-5">
          <label className="block text-[#8a7d5a] text-xs uppercase tracking-wide mb-2">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            value={email}
            onChange={(e) => {
              setemail(e.target.value);
              if (errors.email) setErrors((p) => ({ ...p, email: "" }));
              if (apiError) setApiError("");
            }}
            placeholder="+91 98765 43210"
            className="w-full bg-[#1e1c14] border border-[#3a3320] rounded-xl px-4 py-3 text-[#f0e8cc] text-sm placeholder-[#4a4030] outline-none focus:border-[#c9922a]"
          />
          {errors.email && (
            <p className="text-xs text-red-500 mt-1">{errors.email}</p>
          )}
        </div>

        {/* Password */}
        <div className="mb-7">
          <label className="block text-[#8a7d5a] text-xs uppercase tracking-wide mb-2">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errors.password) setErrors((p) => ({ ...p, password: "" }));
                if (apiError) setApiError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleLogin(e)}
              placeholder="Enter your password"
              className="w-full bg-[#1e1c14] border border-[#3a3320] rounded-xl px-4 pr-10 py-3 text-[#f0e8cc] text-sm placeholder-[#4a4030] outline-none focus:border-[#c9922a]"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5040]"
            >
              {showPassword ? <FiEye size={16} /> : <FiEyeOff size={16} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-500 mt-1">{errors.password}</p>
          )}
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full py-3 rounded-xl font-medium text-[#1a1000] bg-linear-to-r from-[#b8831e] to-[#e8b840] hover:opacity-90 active:scale-95 transition-all disabled:opacity-60"
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>

        <p className="text-center text-[#4a4030] text-xs mt-6">
          GoldSaver Enterprise © 2026 · v2.1.0
        </p>
      </div>
    </div>
  );
}
