import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { logout as logoutAction } from "../store/slices/authSlice";

/** Tell the backend, then clear tokens, cached user and cart, and go to /login. */
export function useLogout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return useCallback(async () => {
    try {
      await api.post("/api/v1/auth/logout", {});
    } catch {
      // logging out locally is what matters
    } finally {
      dispatch(logoutAction());
      navigate("/login", { replace: true });
    }
  }, [dispatch, navigate]);
}
