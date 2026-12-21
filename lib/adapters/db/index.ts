import { postgresDb } from './postgres'
import type { DbAdapter } from './interface'

export const db: DbAdapter = postgresDb
