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
