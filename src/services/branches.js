import api from "./api"

export async function createBranch(payload) {
  const response = await api.post("/api/v1/branches", payload)
  return response.data?.data || null
}

export async function getBranches(params = {}) {
  const response = await api.get("/api/v1/branches", { params })
  const payload = response.data?.data
  if (Array.isArray(payload)) {
    return {
      items: payload,
      total: payload.length,
      page: 1,
      page_size: payload.length || 10,
      total_pages: 1,
      status_counts: {
        all: payload.length,
        active: payload.filter((item) => String(item.status || "").toLowerCase() === "active").length,
        inactive: payload.filter((item) => String(item.status || "").toLowerCase() === "inactive").length,
      },
    }
  }
  return payload || { items: [], total: 0, page: 1, page_size: 10, total_pages: 0, status_counts: { all: 0, active: 0, inactive: 0 } }
}

export async function getBranchById(branchId) {
  const response = await api.get(`/api/v1/branches/${branchId}`)
  return response.data?.data || null
}

export async function updateBranch(branchId, payload) {
  const response = await api.put(`/api/v1/branches/${branchId}`, payload)
  return response.data?.data || null
}

export async function getBranchDeepDetail(branchId) {
  const response = await api.get(`/api/v1/branches/${branchId}/deep-detail`)
  return response.data?.data || null
}

export async function getBranchesSummary() {
  const response = await api.get("/api/v1/branches/summary")
  return response.data?.data || null
}
