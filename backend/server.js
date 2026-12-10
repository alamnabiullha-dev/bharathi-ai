import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import chatRoutes from './routes/chatRoutes.js'
import { connectDatabase } from './config/database.js'

const app = express()
const port = Number(process.env.PORT) || 4000
const origins = (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim())
app.disable('x-powered-by')
app.use(helmet())
app.use(cors({ origin: (origin, callback) => !origin || origins.includes(origin) ? callback(null, true) : callback(new Error('Origin is not allowed.')) }))
app.use(express.json({ limit: '64kb' }))
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))
app.use('/api/chat', rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'You are sending messages too quickly. Please wait.' } }))
app.use('/api/chat', chatRoutes)
app.use((_req, res) => res.status(404).json({ error: 'Endpoint not found.' }))
app.use((error, _req, res, _next) => {
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' })
  if (error.message === 'Origin is not allowed.') return res.status(403).json({ error: 'This origin is not allowed.' })
  if (process.env.NODE_ENV !== 'production') console.error('Request failed:', error.message)
  res.status(error.status || 500).json({ error: error.status ? error.message : 'Something went wrong on the server.' })
})

try { await connectDatabase(process.env.MONGODB_URI) }
catch (error) { console.error(`MongoDB connection failed: ${error.message}`); process.exit(1) }
app.listen(port, () => console.info(`Bharathi AI API listening on ${port}`))
