import api from "./api"

export async function getCustomersSummary() {
  const response = await api.get("/api/v1/customers/summary")
  return response.data?.data || {}
}

export async function getCustomers(params = {}) {
  const response = await api.get("/api/v1/customers", { params })
  return response.data?.data || { customers: [], total: 0, page: 1, page_size: 10, total_pages: 0, type_counts: { all: 0, vip: 0, regular: 0, new: 0 } }
}

export async function getCustomer(customerId) {
  const response = await api.get(`/api/v1/customers/${customerId}`)
  return response.data?.data || {}
}

export async function createCustomer(payload) {
  const response = await api.post("/api/v1/customers", payload)
  return response.data?.data || {}
}

export async function updateCustomer(customerId, payload) {
  const response = await api.put(`/api/v1/customers/${customerId}`, payload)
  return response.data?.data || {}
}

export async function getCustomerHistory(customerId) {
  const response = await api.get(`/api/v1/customers/${customerId}/history`)
  return response.data?.data || null
}
