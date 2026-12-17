import 'dotenv/config'
import pg from 'pg'

const { Client } = pg

const host = process.env.PGHOST || 'localhost'
const port = Number(process.env.PGPORT || 5432)
const user = process.env.PGUSER || 'postgres'
const password = process.env.PGPASSWORD || 'admin@123'
const targetDb = process.env.PGDATABASE || 'eitb_tasks'
const shouldReset = process.argv.includes('--reset')

async function ensureDatabase() {
  if (!/^[a-zA-Z0-9_]+$/.test(targetDb)) {
    throw new Error(`Invalid database name "${targetDb}"`)
  }

  const adminClient = new Client({
    host,
    port,
    user,
    password,
    database: 'postgres',
  })

  try {
    await adminClient.connect()
    const check = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [targetDb]
    )

    if (check.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE "${targetDb}"`)
      console.log(`Created PostgreSQL database "${targetDb}".`)
    } else {
      console.log(`PostgreSQL database "${targetDb}" already exists.`)
    }
  } finally {
    await adminClient.end()
  }

  if (shouldReset) {
    const dbClient = new Client({
      host,
      port,
      user,
      password,
      database: targetDb,
    })
    try {
      await dbClient.connect()
      await dbClient.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;')
      console.log(`Reset schema in PostgreSQL database "${targetDb}".`)
    } finally {
      await dbClient.end()
    }
  }
}

ensureDatabase().catch((err) => {
  console.error('Failed to initialize PostgreSQL database:', err.message || err)
  process.exit(1)
})
