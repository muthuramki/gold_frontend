import api from "./api"

export async function getCurrentRates(params = {}) {
  const response = await api.get("/api/v1/rates/current", { params })
  return response.data?.data || { gold: {}, silver: {} }
}

export async function updateRates(payload) {
  const response = await api.put("/api/v1/rates/update", payload)
  return response.data?.data || {}
}

export async function getRateHistory(params = {}) {
  const response = await api.get("/api/v1/rates/history", { params })
  return response.data?.data?.history || []
}
