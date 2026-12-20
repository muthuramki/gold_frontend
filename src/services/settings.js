import api from "./api"

export async function getSettingsProfile() {
  const response = await api.get("/api/v1/settings/profile")
  return response.data?.data || {}
}

export async function updateSettingsProfile(payload) {
  const response = await api.put("/api/v1/settings/profile", payload)
  return response.data?.data || {}
}

// params: { shop_id } (SUPER_ADMIN only; shop admins always get their own shop)
export async function getSettingsStore(params = {}) {
  const response = await api.get("/api/v1/settings/store", { params })
  return response.data?.data || {}
}

export async function updateSettingsStore(payload, params = {}) {
  const response = await api.put("/api/v1/settings/store", payload, { params })
  return response.data?.data || {}
}

export async function getSettingsNotifications() {
  const response = await api.get("/api/v1/settings/notifications")
  return response.data?.data || {}
}

export async function updateSettingsNotifications(payload) {
  const response = await api.put("/api/v1/settings/notifications", payload)
  return response.data?.data || {}
}

export async function saveAllSettings(payload) {
  const response = await api.post("/api/v1/settings/save-all", payload)
  return response.data?.data || {}
}
