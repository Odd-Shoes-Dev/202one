import { randomBytes } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, appendFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { spawn, execFileSync } from 'node:child_process'
import { parse } from 'dotenv'
import EmbeddedPostgres from 'embedded-postgres'
import pg from 'pg'

const envPath = '.env.local'
const env = existsSync(envPath) ? parse(readFileSync(envPath)) : {}
for (const [key, size] of Object.entries({ ADMIN_PASSWORD: 15, SESSION_SECRET: 32, LOCAL_DB_PASSWORD: 32 })) {
  if (!env[key]) {
    env[key] = randomBytes(size).toString('hex')
    appendFileSync(envPath, '\n' + key + '=' + env[key] + '\n', { mode: 0o600 })
  }
}
if (env.STUDIO_EMAIL === undefined) appendFileSync(envPath, '\nSTUDIO_EMAIL=info@blueoxkampus.com\n')

const databaseDir = resolve('.local/postgres')
const options = { user: 'studio', password: env.LOCAL_DB_PASSWORD, port: 54322 }
const client = () => new pg.Client({ ...options, host: '127.0.0.1', database: 'postgres' })

async function connect() {
  const connection = client()
  await connection.connect()
  return connection
}

async function migrate(connection) {
  const files = readdirSync('db/migrations').filter(f => /^\d+_.+\.sql$/.test(f)).sort()
  await connection.query('SELECT pg_advisory_lock(20201)')
  for (const file of files) {
    if (file !== files[0] || (await connection.query("SELECT to_regclass('migrations_log') AS id")).rows[0].id) {
      const result = await connection.query('SELECT 1 FROM migrations_log WHERE filename = $1', [file])
      if (result.rowCount) continue
    }
    await connection.query('BEGIN')
    try {
      await connection.query(readFileSync(resolve('db/migrations', file), 'utf8'))
      await connection.query('INSERT INTO migrations_log(filename) VALUES ($1)', [file])
      await connection.query('COMMIT')
      console.log('Applied', file)
    } catch (error) {
      await connection.query('ROLLBACK')
      throw error
    }
  }
  console.log('Local PostgreSQL ready on 127.0.0.1:54322')
}

let stopDatabase
try {
  const connection = await connect().catch(async error => {
    if (error.code !== 'ECONNREFUSED') throw error
    mkdirSync(databaseDir, { recursive: true })
    const server = new EmbeddedPostgres({
      ...options, databaseDir, persistent: true, authMethod: 'scram-sha-256',
      initdbFlags: ['--encoding=UTF8', '--locale=C'], postgresFlags: ['-h', '127.0.0.1'],
      onLog: message => { if (/error|fatal/i.test(message)) console.error(message) },
    })
    if (!existsSync(resolve(databaseDir, 'PG_VERSION'))) await server.initialise()
    if (process.platform === 'win32') {
      // pg_ctl runs the child with a restricted token, including from an elevated terminal.
      const { pg_ctl } = await import('@embedded-postgres/windows-x64')
      const control = (...args) => execFileSync(pg_ctl, ['-D', databaseDir, '-w', ...args], { windowsHide: true, stdio: 'ignore' })
      control('-l', resolve('.local/postgres.log'), '-o', '-p 54322 -h 127.0.0.1', 'start')
      stopDatabase = () => control('-m', 'fast', 'stop')
      process.once('exit', () => stopDatabase?.())
    } else {
      await server.start()
      stopDatabase = () => server.stop()
    }
    return connect()
  })
  try {
    await migrate(connection)
  } finally {
    await connection.end()
  }
  const mode = process.argv[2]
  if (mode === 'dev' || mode === 'start') {
    const child = spawn(process.execPath, ['node_modules/next/dist/bin/next', mode, '-H', '127.0.0.1', ...process.argv.slice(3)], {
      stdio: 'inherit', env: { ...process.env, ...env },
    })
    process.exitCode = await new Promise(resolve => child.on('exit', code => resolve(code ?? 0)))
  }
} finally {
  const stop = stopDatabase
  stopDatabase = undefined
  await stop?.()
}
