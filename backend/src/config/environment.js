import dotenv from 'dotenv'

dotenv.config()

const parseInteger = (value, fallback) => {
  const parsed = Number.parseInt(value, 10)
  return Number.isNaN(parsed) ? fallback : parsed
}

const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === null || value === '') {
    return fallback
  }

  return value.toLowerCase() === 'true'
}

const parseCsv = (value, fallback = []) => {
  if (!value) {
    return fallback
  }

  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

const databaseUrl = process.env.DATABASE_URL?.trim() || ''

export const environment = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInteger(process.env.PORT, 3000),
  corsOrigins: parseCsv(process.env.CORS_ORIGIN || process.env.CORS_ORIGINS, [
    'http://localhost:5173',
  ]),
  databaseUrl,
  hasDatabaseConfig:
    Boolean(databaseUrl) ||
    Boolean(process.env.PGHOST) ||
    Boolean(process.env.PGUSER) ||
    Boolean(process.env.PGDATABASE),
  postgres: {
    host: process.env.PGHOST || 'localhost',
    port: parseInteger(process.env.PGPORT, 5432),
    database: process.env.PGDATABASE || 'expense_tracker',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || '',
    ssl: parseBoolean(process.env.PGSSL, false),
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  },
}