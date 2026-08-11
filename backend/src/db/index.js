import { Pool } from 'pg'
import { environment } from '../config/environment.js'
import { runMigrations, runSeedData } from './migrate.js'

const poolConfig = environment.databaseUrl
  ? {
      connectionString: environment.databaseUrl,
      ssl: environment.postgres.ssl ? { rejectUnauthorized: false } : false,
    }
  : {
      host: environment.postgres.host,
      port: environment.postgres.port,
      database: environment.postgres.database,
      user: environment.postgres.user,
      password: environment.postgres.password,
      ssl: environment.postgres.ssl ? { rejectUnauthorized: false } : false,
    }

export const pool = new Pool(poolConfig)

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error)
})

export const query = (text, parameters = []) => pool.query(text, parameters)

export const withTransaction = async (operation) => {
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    const result = await operation(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export const initializeDatabase = async () => {
  if (!environment.hasDatabaseConfig) {
    return { connected: false, skipped: true }
  }

  try {
    await query('SELECT 1')
    const migrationResult = await runMigrations(pool)

    if (migrationResult.applied.length > 0) {
      console.log(`Applied migrations: ${migrationResult.applied.join(', ')}`)
    }

    const seedResult = await runSeedData(pool)
    if (seedResult.applied.length > 0) {
      console.log(`Applied seed statements: ${seedResult.applied.join(', ')}`)
    }

    return { connected: true, skipped: false, migrationResult, seedResult }
  } catch (error) {
    console.error('PostgreSQL initialization failed:', error.message)
    return { connected: false, skipped: false, error }
  }
}

export const closeDatabase = async () => {
  await pool.end()
}