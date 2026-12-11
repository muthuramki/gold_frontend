import api from "./api"

export async function getStaffSummary() {
  const response = await api.get("/api/v1/staff/summary")
  return response.data?.data || {}
}

export async function getStaff(params = {}) {
  const response = await api.get("/api/v1/staff", { params })
  return response.data?.data || { staff: [], total: 0, page: 1, page_size: 10, total_pages: 0, status_counts: { all: 0, active: 0, on_leave: 0 } }
}

export async function getStaffById(staffId) {
  const response = await api.get(`/api/v1/staff/${staffId}`)
  return response.data?.data || null
}

export async function createStaff(payload) {
  const response = await api.post("/api/v1/staff", payload)
  return response.data?.data || {}
}

export async function updateStaff(staffId, payload) {
  const response = await api.put(`/api/v1/staff/${staffId}`, payload)
  return response.data?.data || {}
}
