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

export async function getCustomerOffers() {
  return unwrap(await api.get(`${BASE}/offers`))?.items || []
}

export async function getCustomerBranches() {
  return unwrap(await api.get(`${BASE}/branches`))?.items || []
}

// wishlist
export async function getWishlist() {
  return unwrap(await api.get(`${BASE}/wishlist`))?.items || []
}

/** Toggles; resolves to { in_wishlist }. */
export async function toggleWishlist(productId) {
  return unwrap(await api.post(`${BASE}/wishlist/${productId}`)) || {}
}

// addresses
export async function getAddresses() {
  return unwrap(await api.get(`${BASE}/addresses`))?.items || []
}

export async function addAddress(payload) {
  return unwrap(await api.post(`${BASE}/addresses`, payload))
}

export async function updateAddress(addressId, payload) {
  return unwrap(await api.put(`${BASE}/addresses/${addressId}`, payload))
}

export async function deleteAddress(addressId) {
  return unwrap(await api.delete(`${BASE}/addresses/${addressId}`))
}

// reserve for pickup
export async function createBooking(payload) {
  return (await api.post(`${BASE}/bookings`, payload)).data
}

export async function getMyBookings() {
  return unwrap(await api.get(`${BASE}/bookings`))?.items || []
}

export async function cancelMyBooking(bookingId) {
  return unwrap(await api.post(`${BASE}/bookings/${bookingId}/cancel`))
}

// savings schemes
export async function getOpenSchemes() {
  return unwrap(await api.get(`${BASE}/schemes`))?.items || []
}

export async function joinScheme(schemeId) {
  return (await api.post(`${BASE}/schemes/${schemeId}/enroll`)).data
}

/** Customer paid by UPI; the shop verifies the reference before it reaches the passbook. */
export async function payInstallment(enrollmentId, { amount, reference }) {
  return (await api.post(`${BASE}/my-schemes/${enrollmentId}/pay`, { amount, payment_mode: "upi", reference })).data
}

// ---- online payment (Razorpay Checkout); the server verifies and books it
export async function getOnlinePayAvailable(enrollmentId) {
  return Boolean(unwrap(await api.get(`${BASE}/my-schemes/${enrollmentId}/pay/online-available`))?.available)
}

export async function createOnlinePayOrder(enrollmentId, amount) {
  return unwrap(await api.post(`${BASE}/my-schemes/${enrollmentId}/pay/order`, { amount }))
}

export async function verifyOnlinePayment(enrollmentId, response) {
  return (await api.post(`${BASE}/my-schemes/${enrollmentId}/pay/verify`, response)).data
}
