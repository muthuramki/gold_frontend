import api from "./api"

const unwrap = (response) => response.data?.data

export async function getEnrollments(params = {}) {
  return unwrap(await api.get("/api/v1/enrollments", { params })) || { items: [], total: 0, page: 1, page_size: 20, summary: {} }
}

export async function createEnrollment(payload) {
  return unwrap(await api.post("/api/v1/enrollments", payload))
}

export async function getEnrollment(enrollmentId) {
  return unwrap(await api.get(`/api/v1/enrollments/${enrollmentId}`))
}

export async function collectInstallment(enrollmentId, payload) {
  return unwrap(await api.post(`/api/v1/enrollments/${enrollmentId}/payments`, payload))
}

export async function getPendingSchemePayments() {
  return unwrap(await api.get("/api/v1/scheme-payments/pending")) || { items: [] }
}

export async function approveSchemePayment(transactionId) {
  return unwrap(await api.post(`/api/v1/scheme-payments/${transactionId}/approve`))
}

export async function rejectSchemePayment(transactionId) {
  return unwrap(await api.post(`/api/v1/scheme-payments/${transactionId}/reject`))
}
