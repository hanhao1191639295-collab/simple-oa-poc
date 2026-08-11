const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

async function request(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const detail = payload?.detail
    const message = typeof detail === 'string' ? detail : '请求失败，请稍后重试'
    throw new Error(message)
  }

  return response.json()
}

export const api = {
  getDashboard: () => request('/api/dashboard'),
  getLeaveRequests: () => request('/api/leave-requests'),
  createLeaveRequest: (payload) =>
    request('/api/leave-requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateLeaveStatus: (id, status) =>
    request(`/api/leave-requests/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
}
