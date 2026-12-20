import api from "./api"

const unwrap = (response) => response.data?.data

/** Logged-in staff user's profile with role, shop and branch. */
export async function getStaffProfile() {
  return unwrap(await api.get("/api/v1/staff-portal/profile")) || {}
}

export async function updateStaffProfile(payload) {
  return unwrap(await api.put("/api/v1/staff-portal/profile", payload))
}

/** Counter dashboard: rate, today's sales, bookings, dues, UPI approvals, low stock, recent bills. */
export async function getCounterDashboard(params = {}) {
  return unwrap(await api.get("/api/v1/staff-portal/dashboard", { params })) || {}
}

export async function changePassword(userId, payload) {
  return (await api.put(`/api/v1/auth/${userId}/change-password`, payload)).data
}
