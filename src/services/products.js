import api from "./api"
import { shrinkImage } from "../utils/imageResize"

export async function getProductCategories() {
  const response = await api.get("/api/v1/products/categories")
  return response.data?.data?.categories || []
}

export async function getProducts(params = {}) {
  const response = await api.get("/api/v1/products", { params })
  return response.data?.data || { products: [], total: 0, page: 1, page_size: 20, total_pages: 0 }
}

export async function createProduct(payload) {
  const response = await api.post("/api/v1/products", payload)
  return response.data?.data || {}
}

export async function uploadProductImage(file, productId) {
  const formData = new FormData()
  formData.append("file", await shrinkImage(file))
  if (productId) formData.append("product_id", String(productId))

  const response = await api.post("/api/v1/products/upload-image", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  })
  return response.data?.data || {}
}

export async function calculateProductPrice(payload) {
  const response = await api.post("/api/v1/products/calculate-price", payload)
  return response.data?.data || {}
}

export async function getProduct(productId) {
  const response = await api.get(`/api/v1/products/${productId}`)
  return response.data?.data || null
}

export async function updateProduct(productId, payload) {
  const response = await api.put(`/api/v1/products/${productId}`, payload)
  return response.data?.data || {}
}

export async function adjustProductStock(productId, payload) {
  const response = await api.post(`/api/v1/products/${productId}/stock`, payload)
  return response.data?.data || {}
}
