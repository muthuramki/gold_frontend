import api from "./api"

// Public (no login) auth endpoints used by the login screen.

export async function forgotPassword(email) {
  return (await api.post("/api/v1/auth/forgot-password", { email })).data
}

export async function resetPassword(payload) {
  return (await api.post("/api/v1/auth/reset-password", payload)).data
}

export async function getPublicShops() {
  return (await api.get("/api/v1/customer/public/shops")).data?.data?.shops || []
}

/** Returns { access_token, refresh_token, customer_id }. */
export async function registerCustomer(payload) {
  return (await api.post("/api/v1/customer/auth/register", payload)).data?.data
}

export async function loginWithPassword(email, password) {
  const form = new URLSearchParams()
  form.append("username", email)
  form.append("password", password)
  return (await api.post("/api/v1/auth/login", form, { headers: { "Content-Type": "application/x-www-form-urlencoded" } })).data
}

export async function fetchMe(accessToken) {
  return (await api.get("/api/v1/auth/me", { headers: { Authorization: `Bearer ${accessToken}` } })).data?.data
}
