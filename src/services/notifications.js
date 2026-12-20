import api from "./api"

const unwrap = (response) => response.data?.data

export async function getNotifications(params = {}) {
  return unwrap(await api.get("/api/v1/notifications", { params })) || { items: [], total: 0, unread_count: 0 }
}

export async function getUnreadCount() {
  return unwrap(await api.get("/api/v1/notifications/unread-count"))?.unread_count || 0
}

export async function markNotificationRead(id) {
  return unwrap(await api.post(`/api/v1/notifications/${id}/read`))
}

export async function markAllNotificationsRead() {
  return unwrap(await api.post("/api/v1/notifications/read-all"))
}
