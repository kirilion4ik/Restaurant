import express from 'express'
import path from 'node:path'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadUser } from './auth.js'
import { HttpError } from './validate.js'
import { publicRoutes } from './routes/public.js'
import { accountRoutes } from './routes/account.js'
import { orderRoutes, reservationRoutes } from './routes/orders.js'
import { adminRoutes } from './routes/admin.js'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(root, 'uploads')

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 'loopback')
  app.use((_req, res, next) => {
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', 'X-Frame-Options': 'DENY' })
    next()
  })
  app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d', fallthrough: false }))

  const api = express.Router()
  // Writes must be JSON (or a raw image upload): a cross-site HTML form cannot send these without a CORS preflight.
  api.use((req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method) || req.method === 'DELETE') return next()
    if (req.is('application/json') || req.is('image/*')) return next()
    res.status(415).json({ error: 'unsupported_media_type' })
  })
  api.use(express.json({ limit: '100kb' }))
  api.use(loadUser)
  api.use(publicRoutes)
  api.use(accountRoutes)
  api.use(orderRoutes)
  api.use(reservationRoutes)
  api.use('/admin', adminRoutes)
  api.use((_req, res) => res.status(404).json({ error: 'not_found' }))
  api.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ error: err.code, ...err.details })
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid_json' })
    if (err.type === 'entity.too.large') return res.status(413).json({ error: 'too_large' })
    if (err.code === '23505') return res.status(409).json({ error: 'duplicate', constraint: err.constraint })
    if (err.code === '23503') return res.status(409).json({ error: 'in_use' })
    console.error(err)
    res.status(500).json({ error: 'server_error' })
  })
  app.use('/api', api)

  // Production: serve the built Vue app with SPA fallback.
  const dist = path.join(root, '..', 'client', 'dist')
  if (existsSync(dist)) {
    app.use(express.static(dist, { index: false }))
    app.get(/^\/(?!api|uploads).*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')))
  }
  return app
}
