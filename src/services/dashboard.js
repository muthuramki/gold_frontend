import api from "./api"

export async function getDashboardSummary(params = {}) {
  const response = await api.get("/api/v1/dashboard/summary", { params })
  return response.data?.data || {}
}
