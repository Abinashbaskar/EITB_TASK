import 'dotenv/config'
import app from './app.js'
import { sequelize } from './models/index.js'

const PORT = Number(process.env.PORT || 5000)

async function startServer() {
  try {
    await sequelize.authenticate()
    console.log('Connected to PostgreSQL')

    const server = app.listen(PORT, () => {
      console.log(`Backend API running on http://localhost:${PORT}`)
    })

    const shutdown = () => {
      server.close(async () => {
        await sequelize.close()
        process.exit(0)
      })
    }

    process.on('SIGINT', shutdown)
    process.on('SIGTERM', shutdown)
  } catch (err) {
    console.error('Failed to start server / connect to PostgreSQL:', err.message)
    process.exit(1)
  }
}

startServer()
