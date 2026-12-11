
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import chatRoutes from './routes/chatRoutes.js'
import { connectDatabase } from './config/database.js'

const app = express()
const port = Number(process.env.PORT) || 4000

// Trust Render reverse proxy
app.set('trust proxy', 1)

// Allowed frontend origins
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())

// Security middleware
app.disable('x-powered-by')
app.use(helmet())

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) =>
      !origin || origins.includes(origin)
        ? callback(null, true)
        : callback(new Error('Origin is not allowed.'))
  })
)

// Parse JSON requests
app.use(express.json({ limit: '64kb' }))

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' })
})

// Rate limiter
const chatLimiter = rateLimit({
  windowMs: 60_000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: 'You are sending messages too quickly. Please wait.'
  }
})

app.use('/api/chat', chatLimiter)

// Chat routes
app.use('/api/chat', chatRoutes)

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: 'Endpoint not found.'
  })
})

// Global error handler
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'Request is too large.'
    })
  }

  if (error.message === 'Origin is not allowed.') {
    return res.status(403).json({
      error: 'This origin is not allowed.'
    })
  }

  console.error('Request failed:', error)

  res.status(error.status || 500).json({
    error: error.status
      ? error.message
      : 'Something went wrong on the server.'
  })
})

// Connect MongoDB and start server
try {
  await connectDatabase(process.env.MONGODB_URI)
} catch (error) {
  console.error(`MongoDB connection failed: ${error.message}`)
  process.exit(1)
}

app.listen(port, () => {
  console.info(`Bharathi AI API listening on ${port}`)
})
