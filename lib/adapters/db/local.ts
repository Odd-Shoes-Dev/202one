import 'server-only'
import { Pool } from 'pg'

const local = globalThis as typeof globalThis & { studioPool?: Pool }

function pool() {
  if (local.studioPool) return local.studioPool

  const password = process.env.LOCAL_DB_PASSWORD
  if (password) {
    local.studioPool = new Pool({
      host: '127.0.0.1', port: 54322, database: 'postgres', user: 'studio',
      password, max: 6,
    })
    return local.studioPool
  }

  const connectionString = process.env.DATABASE_URL?.trim()
  if (connectionString) {
    local.studioPool = new Pool({
      connectionString,
      max: 6,
      ssl: connectionString.includes('localhost') || connectionString.includes('127.0.0.1') ? false : { rejectUnauthorized: false },
    })
    return local.studioPool
  }

  throw new Error('Set DATABASE_URL, or run npm run migrate to initialise the local database.')
}

// Uses the local embedded PostgreSQL cluster when LOCAL_DB_PASSWORD is set, otherwise DATABASE_URL.
export async function sql(parts: TemplateStringsArray, ...values: unknown[]) {
  const query = parts.reduce((text, part, i) => text + (i ? '$' + i : '') + part, '')
  return (await pool().query(query, values)).rows
}
