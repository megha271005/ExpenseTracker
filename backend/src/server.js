import app from './app.js'
import { environment } from './config/environment.js'
import { closeDatabase, initializeDatabase } from './db/index.js'

const startServer = async () => {
  const databaseStatus = await initializeDatabase()

  if (databaseStatus.connected) {
    console.log('PostgreSQL connection established')
  } else if (databaseStatus.skipped) {
    console.log('PostgreSQL connection skipped because no database configuration was provided')
  } else {
    console.warn('PostgreSQL is not available. The API will still serve non-database routes.')
  }

  const server = app.listen(environment.port, () => {
    console.log(`Expense Tracker API listening on port ${environment.port}`)
  })

  server.on('error', (error) => {
    console.error('Server failed to start:', error)
    process.exit(1)
  })

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`)

    server.close(async () => {
      try {
        await closeDatabase()
      } catch (error) {
        console.error('Error while closing PostgreSQL connection:', error)
      }

      process.exit(0)
    })

    setTimeout(() => {
      console.error('Forced shutdown after timeout')
      process.exit(1)
    }, 10000).unref()
  }

  process.on('SIGINT', () => {
    void shutdown('SIGINT')
  })

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM')
  })
}

void startServer()