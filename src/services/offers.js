import api from "./api"

export async function getOffers(params = {}) {
  const response = await api.get("/api/v1/offers", { params })
  return response.data?.data || { offers: [], total: 0, page: 1, page_size: 20, total_pages: 0 }
}

export async function createOffer(payload) {
  const response = await api.post("/api/v1/offers", payload)
  return response.data?.data || {}
}

export async function updateOffer(offerId, payload) {
  const response = await api.put(`/api/v1/offers/${offerId}`, payload)
  return response.data?.data || {}
}

export async function setOfferStatus(offerId, status) {
  const response = await api.patch(`/api/v1/offers/${offerId}/status`, { status })
  return response.data?.data || {}
}

export async function deleteOffer(offerId) {
  const response = await api.delete(`/api/v1/offers/${offerId}`)
  return response.data?.data || {}
}
