import api from "./api"

const unwrap = (response) => response.data?.data

export async function getShops(params = {}) {
  return unwrap(await api.get("/api/v1/shops", { params })) || { items: [], total: 0, page: 1, page_size: 20, status_counts: {} }
}

export async function getShop(shopId) {
  return unwrap(await api.get(`/api/v1/shops/${shopId}`))
}

export async function createShop(payload) {
  return unwrap(await api.post("/api/v1/shops", payload))
}

export async function updateShop(shopId, payload) {
  return unwrap(await api.put(`/api/v1/shops/${shopId}`, payload))
}

export async function setShopStatus(shopId, status) {
  return unwrap(await api.patch(`/api/v1/shops/${shopId}/status`, { status }))
}

export async function getPlatformDashboard() {
  return unwrap(await api.get("/api/v1/dashboard/platform"))
}
