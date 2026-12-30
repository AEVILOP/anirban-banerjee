import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import cors from 'cors'
import express from 'express'
import { connectDb, getDbStatus, isDbConnected } from './config/db.js'
import authRoutes from './routes/auth.js'
import portfolioRoutes, { broadcastPortfolioUpdate } from './routes/portfolio.js'
import { ensureSeeded } from './services/portfolioStore.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '../.env') })

const app = express()
const port = Number(process.env.PORT || 5000)

const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((item) => item.trim().replace(/\/+$/, ''))
  .filter(Boolean)

const VERCEL_PROJECT_ORIGIN_RE = /^https:\/\/anirban-banerjee(?:-[a-z0-9-]+)*\.vercel\.app$/i

const corsOptions = {
  origin(origin, callback) {
    const cleanOrigin = origin ? origin.replace(/\/+$/, '') : ''
    const isLocalOrigin = Boolean(
      cleanOrigin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(cleanOrigin),
    )
    const isVercelProject = Boolean(cleanOrigin && VERCEL_PROJECT_ORIGIN_RE.test(cleanOrigin))
    if (
      !cleanOrigin ||
      isLocalOrigin ||
      isVercelProject ||
      allowedOrigins.includes('*') ||
      allowedOrigins.includes(cleanOrigin)
    ) {
      return callback(null, true)
    }
    return callback(null, false)
  },
  credentials: true,
}

app.use(cors(corsOptions))
app.options('*', cors(corsOptions))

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
  const status = getDbStatus()
  res.json({
    ok: true,
    ...status,
    mode: status.dbConnected ? 'mongodb' : 'fallback',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api', portfolioRoutes)

async function boot() {
  const uri = process.env.MONGODB_URI
  const connected = await connectDb(uri)
  if (connected) {
    await ensureSeeded()
  } else if ((uri || '').trim()) {
    const retryTimer = setInterval(async () => {
      if (isDbConnected()) {
        clearInterval(retryTimer)
        return
      }
      const ok = await connectDb(uri)
      if (ok) {
        await ensureSeeded()
        broadcastPortfolioUpdate('db-connected')
        clearInterval(retryTimer)
      }
    }, 15000)
    retryTimer.unref?.()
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
