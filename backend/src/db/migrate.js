import { readdir, readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { pool } from './index.js'

const currentDirectory = dirname(fileURLToPath(import.meta.url))
const migrationsDirectory = join(currentDirectory, 'migrations')
const seedFileName = '002_seed_default_data.sql'

const ensureMigrationTable = async (client) => {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `)
}

const listMigrationFiles = async () => {
  const files = await readdir(migrationsDirectory)
  return files.filter((file) => file.endsWith('.sql')).sort()
}

const getAppliedMigrations = async (client) => {
  const result = await client.query('SELECT version FROM schema_migrations ORDER BY version')
  return new Set(result.rows.map((row) => row.version))
}

const applyStatements = async (client, fileName) => {
  const filePath = join(migrationsDirectory, fileName)
  const sql = await readFile(filePath, 'utf8')
  await client.query(sql)
  await client.query('INSERT INTO schema_migrations (version) VALUES ($1)', [fileName])
}

export const runMigrations = async (databasePool = pool) => {
  const client = await databasePool.connect()

  try {
    await client.query('BEGIN')
    await ensureMigrationTable(client)

    const appliedMigrations = await getAppliedMigrations(client)
    const migrationFiles = await listMigrationFiles()
    const pendingMigrations = migrationFiles.filter((fileName) => fileName !== seedFileName)

    const applied = []

    for (const migrationFile of pendingMigrations) {
      if (appliedMigrations.has(migrationFile)) {
        continue
      }

      await applyStatements(client, migrationFile)
      applied.push(migrationFile)
    }

    await client.query('COMMIT')
    return { applied, skipped: pendingMigrations.length - applied.length }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

export const runSeedData = async (databasePool = pool) => {
  const client = await databasePool.connect()

  try {
    await client.query('BEGIN')
    await ensureMigrationTable(client)

    const appliedMigrations = await getAppliedMigrations(client)

    if (appliedMigrations.has(seedFileName)) {
      await client.query('COMMIT')
      return { applied: [], skipped: 1 }
    }

    await applyStatements(client, seedFileName)
    await client.query('COMMIT')
    return { applied: [seedFileName], skipped: 0 }
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

const runFromCli = async () => {
  const shouldSeedOnly = process.argv.includes('--seed')

  try {
    if (shouldSeedOnly) {
      const result = await runSeedData(pool)
      console.log(JSON.stringify(result, null, 2))
    } else {
      const result = await runMigrations(pool)
      console.log(JSON.stringify(result, null, 2))
    }

    await pool.end()
  } catch (error) {
    console.error(error)
    await pool.end()
    process.exit(1)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  void runFromCli()
}