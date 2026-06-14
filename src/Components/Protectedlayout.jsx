import { useState, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { Outlet, Navigate } from "react-router-dom";
import { useTokenExpiry } from "../hooks/useTokenExpiry";
import SessionExpiryModal from "./SessionExpiryModal";
import Layout from "./Layout"; // ✅ add this

function decodeJwt(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export default function ProtectedLayout() {
  const [showModal, setShowModal] = useState(false);
  const isLoggedIn = useSelector((s) => s.auth.isLoggedIn);
  const accessToken = useSelector((s) => s.auth.accessToken);

  const warningWindowSec = useMemo(() => {
    const token = localStorage.getItem("access_token") || accessToken;
    if (!token) return 120;
    const payload = decodeJwt(token);
    if (!payload?.exp) return 120;
    const expiresInMs = payload.exp * 1000 - Date.now();
    const WARN_BEFORE_MS = Math.min(expiresInMs * 0.1, 2 * 60 * 1000);
    return Math.floor(WARN_BEFORE_MS / 1000);
  }, [accessToken]);

  const onShowPopup = useCallback(() => setShowModal(true), []);
  const onHidePopup = useCallback(() => setShowModal(false), []);

  const { refreshToken, forceLogout } = useTokenExpiry({ onShowPopup, onHidePopup });

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  return (
    // ✅ only this changed
    <Layout>
      <Outlet />
      <SessionExpiryModal
        isOpen={showModal}
        onStay={refreshToken}
        onLogout={forceLogout}
        countdownSec={warningWindowSec}
      />
    </Layout>
  );
}