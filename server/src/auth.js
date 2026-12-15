import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from 'node:crypto'
import { promisify } from 'node:util'
import { db } from './db.js'

const scrypt = promisify(scryptCb)
const SESSION_DAYS = 30
export const COOKIE = 'polumysok_session'

export async function hashPassword(password) {
  const salt = randomBytes(16)
  const key = await scrypt(password, salt, 64)
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`
}

export async function verifyPassword(password, stored) {
  const [scheme, saltHex, keyHex] = stored.split('$')
  if (scheme !== 'scrypt') return false
  const key = await scrypt(password, Buffer.from(saltHex, 'hex'), 64)
  return timingSafeEqual(key, Buffer.from(keyHex, 'hex'))
}

const sha256 = (s) => createHash('sha256').update(s).digest('hex')

export async function createSession(res, userId) {
  const token = randomBytes(32).toString('base64url')
  await db.query(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, now() + interval '${SESSION_DAYS} days')`,
    [sha256(token), userId]
  )
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_DAYS * 86400e3,
    path: '/'
  })
}

export async function destroySession(req, res) {
  const token = readCookie(req)
  if (token) await db.query('DELETE FROM sessions WHERE token_hash = $1', [sha256(token)])
  res.clearCookie(COOKIE, { path: '/' })
}

function readCookie(req) {
  const header = req.headers.cookie || ''
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === COOKIE) return decodeURIComponent(v.join('='))
  }
  return null
}

export async function loadUser(req, _res, next) {
  const token = readCookie(req)
  req.user = null
  if (token) {
    const { rows } = await db.query(
      `SELECT u.id, u.email, u.first_name, u.last_name, u.phone, r.name AS role
         FROM sessions s JOIN users u ON u.id = s.user_id JOIN roles r ON r.id = u.role_id
        WHERE s.token_hash = $1 AND s.expires_at > now()`,
      [sha256(token)]
    )
    req.user = rows[0] || null
  }
  next()
}

export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'auth_required' })
  next()
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'auth_required' })
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'forbidden' })
  next()
}

// shortcut: in-memory limiter, per process; move to a shared store when running several instances
const attempts = new Map()
export function rateLimit(max, windowMs) {
  return (req, res, next) => {
    const key = `${req.path}:${req.ip}`
    const now = Date.now()
    const hit = attempts.get(key)
    if (!hit || hit.reset < now) {
      attempts.set(key, { count: 1, reset: now + windowMs })
      return next()
    }
    if (++hit.count > max) return res.status(429).json({ error: 'too_many_requests' })
    next()
  }
}
