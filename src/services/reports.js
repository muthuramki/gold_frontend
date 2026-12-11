import api from "./api"

export async function getReportsSummary() {
  const response = await api.get("/api/v1/reports/summary")
  return response.data?.data || {}
}

export async function getReportTrend(params = {}) {
  const response = await api.get("/api/v1/reports/revenue-trend", { params })
  return response.data?.data?.trend || []
}

export async function getBranchPerformance() {
  const response = await api.get("/api/v1/reports/branch-performance")
  return response.data?.data?.branches || []
}

export async function getSalesByCategory() {
  const response = await api.get("/api/v1/reports/sales-by-category")
  return response.data?.data?.categories || []
}

export async function getSchemeCollection() {
  const response = await api.get("/api/v1/reports/scheme-collection")
  return response.data?.data?.schemes || []
}

// Accounting reports (admins only). params: date_from, date_to, date, shop_id, branch_id
export async function getGstReport(params = {}) {
  const response = await api.get("/api/v1/reports/gst", { params })
  return response.data?.data || null
}

export async function getDayBook(params = {}) {
  const response = await api.get("/api/v1/reports/day-book", { params })
  return response.data?.data || null
}

export async function getOldGoldReport(params = {}) {
  const response = await api.get("/api/v1/reports/old-gold", { params })
  return response.data?.data || null
}

export async function getStockValuation(params = {}) {
  const response = await api.get("/api/v1/reports/stock-valuation", { params })
  return response.data?.data || null
}
