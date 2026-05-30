const base = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

const ADMIN_TOKEN_KEY = 'admin_token'

export function getAdminToken() {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY)
}

export function setAdminToken(token) {
  if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
  else sessionStorage.removeItem(ADMIN_TOKEN_KEY)
}

async function parseJsonResponse(res) {
  const text = await res.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = { error: text || 'Invalid JSON' }
    }
  }
  if (!res.ok) {
    const err = new Error(data?.error || res.statusText || 'Request failed')
    err.status = res.status
    err.body = data
    throw err
  }
  return data
}

export async function apiGet(path) {
  const res = await fetch(`${base}${path}`)
  return parseJsonResponse(res)
}

export async function apiPost(path, body) {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseJsonResponse(res)
}

export async function apiPut(path, body) {
  const res = await fetch(`${base}${path}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseJsonResponse(res)
}

export async function apiDelete(path) {
  const res = await fetch(`${base}${path}`, { method: 'DELETE' })
  if (res.status === 204) return null
  return parseJsonResponse(res)
}

/** Authenticated admin API (Bearer from sessionStorage). */
export async function apiAdmin(method, path, body) {
  const token = getAdminToken()
  const headers = {}
  if (token) headers.Authorization = `Bearer ${token}`
  const opts = { method, headers }
  if (body !== undefined && method !== 'GET' && method !== 'DELETE') {
    headers['Content-Type'] = 'application/json'
    opts.body = JSON.stringify(body)
  }
  const res = await fetch(`${base}${path}`, opts)
  if (res.status === 204) return null
  return parseJsonResponse(res)
}

export async function apiAdminGet(path) {
  return apiAdmin('GET', path)
}

export async function apiAdminPost(path, body) {
  return apiAdmin('POST', path, body)
}

export async function apiAdminPut(path, body) {
  return apiAdmin('PUT', path, body)
}

export async function apiAdminDelete(path) {
  return apiAdmin('DELETE', path)
}
