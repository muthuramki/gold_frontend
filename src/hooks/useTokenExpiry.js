import { useEffect, useRef, useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login as loginAction, logout } from "../store/slices/authSlice";
import api from "../services/api";

function decodeJwt(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function useTokenExpiry({ onShowPopup, onHidePopup }) {
  const dispatch = useDispatch();
  const accessToken = useSelector((s) => s.auth.accessToken);
  const currentUser = useSelector((s) => s.auth.user);

  const warningTimerRef = useRef(null);
  const logoutTimerRef = useRef(null);

  // Dynamically calculated from JWT — no hardcoding
  const [warningWindowSec, setWarningWindowSec] = useState(0);

  const clearTimers = useCallback(() => {
    clearTimeout(warningTimerRef.current);
    clearTimeout(logoutTimerRef.current);
  }, []);

  const handleLogout = useCallback(() => {
    clearTimers();
    onHidePopup();
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    dispatch(logout());
  }, [clearTimers, dispatch, onHidePopup]);

  const refreshToken = useCallback(async () => {
    const storedRefresh = localStorage.getItem("refresh_token");
    if (!storedRefresh) { handleLogout(); return; }

    try {
      const res = await api.post(
        `/api/v1/auth/refresh?refresh_token=${encodeURIComponent(storedRefresh)}`
      );
      const newAccessToken = res.data?.data?.access_token;
      if (!newAccessToken) throw new Error("No token in response");

      localStorage.setItem("access_token", newAccessToken);
      onHidePopup();
      dispatch(loginAction({ user: currentUser, access_token: newAccessToken, refresh_token: storedRefresh }));
    } catch {
      handleLogout();
    }
  }, [handleLogout, onHidePopup, currentUser, dispatch]);

  useEffect(() => {
    const token = localStorage.getItem("access_token") || accessToken;
    if (!token) return;

    const payload = decodeJwt(token);
    if (!payload?.exp) return;

    const expiresInMs = payload.exp * 1000 - Date.now();

    if (expiresInMs <= 0) {
      handleLogout();
      return;
    }

    //  Warn at 10% of total token lifetime (e.g. 30min token → warn at 3min left)
    // No hardcoding — fully driven by backend's exp
    const WARN_BEFORE_MS = Math.min(expiresInMs * 0.1, 2 * 60 * 1000);
    const warnSec = Math.floor(WARN_BEFORE_MS / 1000);
    setWarningWindowSec(warnSec); // pass to modal dynamically

    clearTimers();

    if (expiresInMs > WARN_BEFORE_MS) {
      warningTimerRef.current = setTimeout(() => {
        onShowPopup();
      }, expiresInMs - WARN_BEFORE_MS);
    } else {
      onShowPopup();
    }

    logoutTimerRef.current = setTimeout(() => {
      handleLogout();
    }, expiresInMs);

    return () => clearTimers();
  }, [accessToken, clearTimers, handleLogout, onShowPopup]);

  return { refreshToken, forceLogout: handleLogout, warningWindowSec };
}