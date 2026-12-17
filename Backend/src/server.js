
import 'dotenv/config'
import app from './app.js'
import { sequelize } from './models/index.js'

const PORT = Number(process.env.PORT || 5000)

async function startServer() {
  try {
    await sequelize.authenticate()
    console.log('Connected to PostgreSQL')

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Backend API running on port ${PORT}`)
    })

    const shutdown = () => {
      console.log('Shutting down server...')

      server.close(async () => {
        try {
          await sequelize.close()
          console.log('PostgreSQL connection closed')
          process.exit(0)
        } catch (error) {
          console.error('Error closing PostgreSQL:', error)
          process.exit(1)
        }
      })
    }

    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)

  } catch (err) {
    console.error(
      'Failed to start server / connect to PostgreSQL:',
      err.message
    )
    process.exit(1)
  }
}

startServer()
