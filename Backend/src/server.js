
import 'dotenv/config'
import app from './app.js'
import { sequelize } from './models/index.js'

const PORT = Number(process.env.PORT || 5000)

async function startServer() {
  try {
    // Connect to PostgreSQL
    await sequelize.authenticate()
    console.log('✅ Connected to PostgreSQL successfully')

    // Start Express server
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Backend API running on port ${PORT}`)
    })

    // Graceful shutdown
    const shutdown = async (signal) => {
      console.log(`${signal} received. Shutting down...`)

      server.close(async () => {
        try {
          await sequelize.close()
          console.log('PostgreSQL connection closed')
          process.exit(0)
        } catch (error) {
          console.error('Database shutdown error:', error)
          process.exit(1)
        }
      })
    }

    process.once('SIGINT', () => shutdown('SIGINT'))
    process.once('SIGTERM', () => shutdown('SIGTERM'))

  } catch (error) {
    console.error('❌ PostgreSQL connection failed')
    console.error('Error name:', error.name)
    console.error('Error message:', error.message)
    console.error('Error details:', error.parent?.message || error.original?.message || 'No additional details')

    process.exit(1)
  }
}

startServer()
