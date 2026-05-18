/**
 * API client — wraps fetch against the Go backend.
 * The JWT token is stored in module scope (memory only, per PRD security requirement).
 */

let _token = null

export function setAuthToken(token) { _token = token }
export function clearAuthToken()    { _token = null  }

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  if (_token) headers['Authorization'] = `Bearer ${_token}`

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || res.statusText)
  }

  if (res.status === 204) return null
  return res.json()
}

const get  = (path)        => request('GET',    path)
const post = (path, body)  => request('POST',   path, body)
const put  = (path, body)  => request('PUT',    path, body)
const del  = (path)        => request('DELETE', path)

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const login = (username, password) =>
  post('/auth/login', { username, password })

// ─── Menu ─────────────────────────────────────────────────────────────────────
export const getCategories  = () => get('/menu/categories')
export const addCategory    = (name) => post('/menu/categories', { name })
export const getMenuItems   = () => get('/menu/items')
export const createMenuItem = (data) => post('/menu/items', data)
export const updateMenuItem = (id, data) => put(`/menu/items/${id}`, data)
export const deleteMenuItem = (id) => del(`/menu/items/${id}`)

// ─── Orders ───────────────────────────────────────────────────────────────────
export const createOrder    = (data) => post('/orders', data)
export const payOrder       = (id, data) => post(`/orders/${id}/pay`, data)
export const voidOrder      = (id) => post(`/orders/${id}/void`)
export const getOrders      = (cashierOnly = false) =>
  get(`/orders${cashierOnly ? '?cashier_only=true' : ''}`)
export const getOrder       = (id) => get(`/orders/${id}`)

// ─── Reports (admin) ──────────────────────────────────────────────────────────
export const getDashboard        = () => get('/reports/dashboard')
export const getDailySummary     = (from, to) => get(`/reports/daily-summary?from=${from}&to=${to}`)
export const getShiftReport      = () => get('/reports/shift')
export const getTrend            = (period) => get(`/reports/trend?period=${period}`)
export const getPaymentBreakdown = (from, to) => get(`/reports/payment-breakdown?from=${from}&to=${to}`)
export const getBestSellers      = (from, to) => get(`/reports/best-sellers?from=${from}&to=${to}`)

// ─── Staff (admin) ────────────────────────────────────────────────────────────
export const getStaff    = () => get('/staff')
export const createStaff = (data) => post('/staff', data)
export const updateStaff = (id, data) => put(`/staff/${id}`, data)
export const deleteStaff = (id) => del(`/staff/${id}`)

// ─── Settings (admin) ─────────────────────────────────────────────────────────
export const getSettings    = () => get('/settings')
export const updateSettings = (data) => put('/settings', data)
