export class ApiError extends Error {
  constructor(status, data) {
    super(data?.error || `http_${status}`)
    this.status = status
    this.data = data || {}
  }
}

export async function api(path, { method = 'GET', body, raw } = {}) {
  const headers = {}
  if (body !== undefined) headers['content-type'] = raw ? raw.type : 'application/json'
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers,
      credentials: 'same-origin',
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body)
    })
  } catch {
    throw new ApiError(0, { error: 'network' })
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

// Prices arrive as exact decimal strings; sums run in integer cents.
export const toCents = (s) => {
  const [e, c = '0'] = String(s).split('.')
  return Number(e) * 100 + Number(c.padEnd(2, '0').slice(0, 2))
}
