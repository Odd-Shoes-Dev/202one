# Local database

Use Node.js 24 and npm. Run `npm ci` and then `npm run dev` at the repository root. Open [the admin](http://127.0.0.1:3000/admin) and enter the generated `ADMIN_PASSWORD` from `.env.local`.

The launcher starts a persistent PostgreSQL 17 cluster under `.local/postgres`, bound to 127.0.0.1 on port 54322. The web server binds to 127.0.0.1. Stop it with Ctrl+C. If a local cluster is already running, the launcher reuses it. Use `npm run migrate` for database setup without the website. Running it twice is safe. No cloud account or system PostgreSQL installation is required.

Keep `.env.local` and the cluster private. The launcher generates missing admin, session and database secrets on first use. Preserve the database password with the cluster. Changing the file alone does not rotate the database role. Back up the stopped cluster and environment file together before moving the project.

## Schema changes

Add numbered SQL files to [db/migrations](../db/migrations/). The runner in [db/local.mjs](../db/local.mjs) takes a PostgreSQL advisory lock and applies each pending file and its log entry in a transaction. Leave applied files unchanged. A failed file rolls back and stops startup.

- 001–007 create the migration log, bookings, pricing, promotions, events, sessions and feedback.
- 008–010 preserve the earlier payment and WhatsApp schema for later use.
- 011 adds booking codes, submission identifiers, quoted line items and enquiry reply details.
- 012 protects confirmed or blocked room reservations against overlap. Creative services do not reserve the room.

## Later hosting

The current launcher and query pool use loopback only. Setting `DATABASE_URL` cannot redirect local migrations. For Neon, provision a separate database, verify its existing schema and migration history, apply pending SQL in order, and explicitly replace the local connection and start command. Decide separately which local records should be transferred. Validate sessions, secure cookies, payment callbacks and email delivery before hosting.
