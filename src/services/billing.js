import api from "./api"

const unwrap = (response) => response.data?.data

export async function getPosProducts(params = {}) {
  return unwrap(await api.get("/api/v1/billing/products", { params })) || { rates: {}, items: [] }
}

export async function getQuote(bill) {
  return unwrap(await api.post("/api/v1/billing/quote", bill))
}

// Matured schemes of a customer that still have value left (a scheme can be used over several bills).
export async function getRedeemableSchemes(params) {
  return unwrap(await api.get("/api/v1/billing/redeemable-schemes", { params })) || { items: [] }
}

export async function createInvoice(payload) {
  return unwrap(await api.post("/api/v1/billing/invoices", payload))
}

export async function getInvoices(params = {}) {
  return unwrap(await api.get("/api/v1/billing/invoices", { params })) || { items: [], total: 0, page: 1, page_size: 20 }
}

export async function getInvoice(invoiceId) {
  return unwrap(await api.get(`/api/v1/billing/invoices/${invoiceId}`))
}

export async function addInvoicePayment(invoiceId, payload) {
  return unwrap(await api.post(`/api/v1/billing/invoices/${invoiceId}/payments`, payload))
}

export async function getBookings(params = {}) {
  return unwrap(await api.get("/api/v1/billing/bookings", { params })) || { items: [] }
}

export async function updateBookingStatus(bookingId, status) {
  return unwrap(await api.patch(`/api/v1/billing/bookings/${bookingId}/status`, { status }))
}

// ---- Razorpay QR / payment link for an invoice balance
export async function createPaymentLink(invoiceId, payload = {}) {
  return unwrap(await api.post(`/api/v1/billing/invoices/${invoiceId}/payment-link`, payload))
}

/** Asks Razorpay if the customer paid; returns { link, invoice }. */
export async function refreshPaymentLink(invoiceId, linkId) {
  return unwrap(await api.post(`/api/v1/billing/invoices/${invoiceId}/payment-links/${linkId}/refresh`))
}

export async function cancelPaymentLink(invoiceId, linkId) {
  return unwrap(await api.post(`/api/v1/billing/invoices/${invoiceId}/payment-links/${linkId}/cancel`))
}

export async function resendPaymentLink(invoiceId, linkId, medium) {
  return unwrap(await api.post(`/api/v1/billing/invoices/${invoiceId}/payment-links/${linkId}/resend`, { medium }))
}
