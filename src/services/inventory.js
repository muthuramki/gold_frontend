import api from "./api"

const unwrap = (response) => response.data?.data

export async function getStock(params = {}) {
  return unwrap(await api.get("/api/v1/inventory/stock", { params })) || { items: [], total: 0, summary: {} }
}

export async function getMovements(params = {}) {
  return unwrap(await api.get("/api/v1/inventory/movements", { params })) || { items: [], total: 0 }
}

export async function createTransfer(payload) {
  return unwrap(await api.post("/api/v1/inventory/transfers", payload))
}
