import api from "./api"

export async function getSchemesSummary() {
  const response = await api.get("/api/v1/schemes/summary")
  return response.data?.data || {}
}

export async function getSchemes(params = {}) {
  const response = await api.get("/api/v1/schemes", { params })
  return response.data?.data || { schemes: [], total: 0, page: 1, page_size: 20, total_pages: 0, status_counts: { all: 0, active: 0, ending: 0, new: 0 } }
}

export async function createScheme(payload) {
  const response = await api.post("/api/v1/schemes", payload)
  return response.data?.data || {}
}

export async function updateScheme(schemeId, payload) {
  const response = await api.put(`/api/v1/schemes/${schemeId}`, payload)
  return response.data?.data || {}
}

export async function stopScheme(schemeId, reason = "") {
  const formData = new FormData()
  if (reason) formData.append("reason", reason)
  const response = await api.patch(`/api/v1/schemes/${schemeId}/stop`, formData)
  return response.data?.data || {}
}

export async function extendScheme(schemeId, extendByDays) {
  const response = await api.patch(`/api/v1/schemes/${schemeId}/extend`, null, {
    params: { extend_by_days: extendByDays },
  })
  return response.data?.data || {}
}
