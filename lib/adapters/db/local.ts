import 'server-only'
import { Pool } from 'pg'

const local = globalThis as typeof globalThis & { studioPool?: Pool }

// Only the local PostgreSQL cluster is used. The deferred payment code has its own Neon client.
export async function sql(parts: TemplateStringsArray, ...values: unknown[]) {
  if (!process.env.LOCAL_DB_PASSWORD) throw new Error('Run npm run migrate to initialise the local database.')
  local.studioPool ??= new Pool({
    host: '127.0.0.1', port: 54322, database: 'postgres', user: 'studio',
    password: process.env.LOCAL_DB_PASSWORD, max: 6,
  })
  const query = parts.reduce((text, part, i) => text + (i ? '$' + i : '') + part, '')
  return (await local.studioPool.query(query, values)).rows
}
