import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.dirname(fileURLToPath(import.meta.url))

async function connect() {
  if (process.env.DATABASE_URL) {
    const { default: pg } = await import('pg')
    const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
    return {
      query: (text, params) => pool.query(text, params),
      exec: (text) => pool.query(text),
      async tx(fn) {
        const client = await pool.connect()
        client.exec = (text) => client.query(text)
        try {
          await client.query('BEGIN')
          const result = await fn(client)
          await client.query('COMMIT')
          return result
        } catch (err) {
          await client.query('ROLLBACK')
          throw err
        } finally {
          client.release()
        }
      },
      close: () => pool.end()
    }
  }
  // Development: embedded Postgres, data kept on disk next to the server.
  const { PGlite } = await import('@electric-sql/pglite')
  const dir = process.env.PGLITE_DIR || path.join(root, '..', 'data', 'pglite')
  if (!dir.startsWith('memory://')) mkdirSync(dir, { recursive: true })
  const lite = new PGlite(dir)
  return {
    query: (text, params) => lite.query(text, params),
    exec: (text) => lite.exec(text),
    tx: (fn) => lite.transaction(fn),
    close: () => lite.close()
  }
}

export const db = await connect()
