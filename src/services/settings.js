import api from "./api"

export async function getSettingsProfile() {
  const response = await api.get("/api/v1/settings/profile")
  return response.data?.data || {}
}

export async function updateSettingsProfile(payload) {
  const response = await api.put("/api/v1/settings/profile", payload)
  return response.data?.data || {}
}

export async function getSettingsStore() {
  const response = await api.get("/api/v1/settings/store")
  return response.data?.data || {}
}

export async function updateSettingsStore(payload) {
  const response = await api.put("/api/v1/settings/store", payload)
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
