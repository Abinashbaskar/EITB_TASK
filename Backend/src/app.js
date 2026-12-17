import cors from 'cors'
import express from 'express'
import { sequelize } from './models/index.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import authRoutes from './routes/authRoutes.js'
import dashboardRoutes from './routes/dashboardRoutes.js'
import taskRoutes from './routes/taskRoutes.js'
import userRoutes from './routes/userRoutes.js'

const app = express()

const allowedOrigins = [
  'http://localhost:5173',
  'https://eitb-task.vercel.app',
]

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
)




app.use(express.json())

app.get('/api/health', async (_req, res, next) => {
  try {
    await sequelize.authenticate()
    res.status(200).json({
      success: true,
      data: { status: 'ok', database: 'connected' },
    })
  } catch (err) {
    next(err)
  }
})

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/dashboard', dashboardRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
