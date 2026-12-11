import api from "./api"

export async function getBranchesSummary() {
  const response = await api.get("/api/v1/branches/summary")
  return response.data?.data || {}
}

export async function getBranchesOverview(params = {}) {
  const response = await api.get("/api/v1/branches/overview", { params })
  return response.data?.data?.branches || []
}

export async function getActiveSchemes(params = {}) {
  const response = await api.get("/api/v1/schemes/active", { params })
  return response.data?.data?.schemes || []
}

export async function getSalesOverview(params = {}) {
  const response = await api.get("/api/v1/sales/overview", { params })
  return response.data?.data || { data_points: [], summary: {} }
}

export async function getTopSellingProducts(params = {}) {
  const response = await api.get("/api/v1/products/top-selling", { params })
  return response.data?.data?.products || []
}
