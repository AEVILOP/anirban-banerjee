import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import { connectDb, isDbConnected } from './config/db.js'
import authRoutes from './routes/auth.js'
import portfolioRoutes from './routes/portfolio.js'
import { ensureSeeded } from './services/portfolioStore.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const app = express()
const port = Number(process.env.PORT || 5000)

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      const isLocalOrigin = Boolean(origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin))
      if (!origin || isLocalOrigin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`))
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: '1mb' }))

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'Portfolio Backend API',
    dbConnected: isDbConnected(),
    mode: isDbConnected() ? 'mongodb' : 'fallback',
    endpoints: [
      'GET /api/health',
      'GET /api/portfolio',
      'POST /api/auth/login',
      'PUT /api/admin/portfolio',
      'POST /api/admin/skills',
    ],
  })
})

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    dbConnected: isDbConnected(),
    mode: isDbConnected() ? 'mongodb' : 'fallback',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api', portfolioRoutes)

async function boot() {
  const connected = await connectDb(process.env.MONGODB_URI)
  if (connected) {
    await ensureSeeded()
  }

  const server = app.listen(port, () => {
    console.log(`[server] Portfolio backend listening on http://localhost:${port}`)
  })

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[server] Port ${port} is already in use. Stop the other server running on port ${port} first, or set a different PORT in backend/.env.`)
      process.exit(1)
    }
    throw err
  })
}

boot()
