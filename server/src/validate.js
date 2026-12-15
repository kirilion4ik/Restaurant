import { LOCALES } from './sql.js'

export class HttpError extends Error {
  constructor(status, code, details) {
    super(code)
    this.status = status
    this.code = code
    this.details = details
  }
}

const bad = (field) => new HttpError(400, 'invalid_field', { field })

export function str(body, field, { min = 0, max = 200, optional = false } = {}) {
  const v = body?.[field]
  if (v === undefined || v === null || v === '') {
    if (optional || min === 0) return ''
    throw bad(field)
  }
  if (typeof v !== 'string') throw bad(field)
  const s = v.trim()
  if (s.length < min || s.length > max) throw bad(field)
  return s
}

export function email(body, field = 'email') {
  const s = str(body, field, { min: 3, max: 200 }).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw bad(field)
  return s
}

export function phone(body, field = 'phone') {
  const s = str(body, field, { min: 5, max: 32 })
  if (!/^[+\d][\d\s()-]{4,31}$/.test(s)) throw bad(field)
  return s
}

export function int(body, field, { min = -2147483648, max = 2147483647, optional = false } = {}) {
  const v = body?.[field]
  if ((v === undefined || v === null || v === '') && optional) return null
  const n = Number(v)
  if (!Number.isInteger(n) || n < min || n > max) throw bad(field)
  return n
}

export function bool(body, field) {
  const v = body?.[field]
  if (v === undefined) return false
  if (typeof v !== 'boolean') throw bad(field)
  return v
}

// Money arrives as a decimal string or number and is passed to Postgres as text, never as a float sum.
export function money(body, field) {
  const s = String(body?.[field] ?? '').trim().replace(',', '.')
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(s)) throw bad(field)
  return s
}

export function localized(body, field, opts) {
  const v = body?.[field]
  if (!v || typeof v !== 'object') throw bad(field)
  return LOCALES.map((l) => {
    try { return str(v, l, opts) } catch { throw bad(`${field}.${l}`) }
  })
}

export function slug(body, field = 'slug') {
  const s = str(body, field, { min: 2, max: 80 })
  if (!/^[a-z0-9-]+$/.test(s)) throw bad(field)
  return s
}

export function oneOf(body, field, values) {
  const v = body?.[field]
  if (!values.includes(v)) throw bad(field)
  return v
}
