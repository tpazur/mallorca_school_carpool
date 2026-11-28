import { session } from './session'
import { locale } from './i18n'

export async function api(path, { method = 'GET', body } = {}) {
  // Standalone demo build (demo/demo.html): answer from the in-browser mock backend instead of Flask.
  if (import.meta.env.MODE === 'demo') {
    const { handle } = await import('./demo/mockBackend')
    const { status, data } = handle(method, path, body === undefined ? undefined : structuredClone(body), session.userId, locale.value)
    if (status >= 400) throw new Error(data?.error || `${status}`)
    return data
  }
  // Accept-Language: the backend translates its error messages
  const headers = { 'Content-Type': 'application/json', 'Accept-Language': locale.value }
  if (session.userId) headers['X-User-Id'] = String(session.userId)
  const res = await fetch('/api' + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (res.status === 204) return null
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error || `${res.status} ${res.statusText}`)
  return data
}

export const get = (p) => api(p)
export const post = (p, body = {}) => api(p, { method: 'POST', body })
export const put = (p, body) => api(p, { method: 'PUT', body })
export const del = (p) => api(p, { method: 'DELETE' })
