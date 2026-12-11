import api from "./api"

const unwrap = (response) => response.data?.data
const BASE = "/api/v1/customer"

export async function getMyProfile() {
  return unwrap(await api.get(`${BASE}/profile`)) || {}
}

export async function updateMyProfile(payload) {
  return unwrap(await api.put(`${BASE}/profile`, payload))
}

export async function getCustomerGoldRate() {
  return unwrap(await api.get(`${BASE}/gold-rate`)) || {}
}

export async function getCustomerCategories() {
  return unwrap(await api.get(`${BASE}/categories`))?.categories || []
}

export async function getCatalogue(params = {}) {
  return unwrap(await api.get(`${BASE}/products`, { params })) || { items: [], total: 0, page: 1, total_pages: 0 }
}

export async function getCatalogueProduct(productId) {
  return unwrap(await api.get(`${BASE}/products/${productId}`))
}

export async function getMySchemes() {
  return unwrap(await api.get(`${BASE}/my-schemes`)) || { items: [], summary: {} }
}

export async function getMyScheme(enrollmentId) {
  return unwrap(await api.get(`${BASE}/my-schemes/${enrollmentId}`))
}

export async function getMyOrders(params = {}) {
  return unwrap(await api.get(`${BASE}/orders`, { params })) || { items: [], total: 0 }
}

export async function getMyOrder(orderId) {
  return unwrap(await api.get(`${BASE}/orders/${orderId}`))
}
