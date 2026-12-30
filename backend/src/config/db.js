import mongoose from 'mongoose'

let lastDbError = ''
let hasMongoUri = false

export function isDbConnected() {
  return mongoose.connection.readyState === 1
}

export function getDbStatus() {
  return {
    dbConnected: isDbConnected(),
    dbConfigured: hasMongoUri,
    dbError: isDbConnected() ? '' : lastDbError,
  }
}

export async function connectDb(uri) {
  const trimmed = (uri || '').trim()
  hasMongoUri = Boolean(trimmed)
  if (!trimmed) {
    lastDbError = ''
    console.warn('[db] MONGODB_URI is empty in backend/.env — running in fallback preview mode until you paste your MongoDB URI.')
    return false
  }

  try {
    await mongoose.connect(trimmed, {
      serverSelectionTimeoutMS: 5000,
    })
    lastDbError = ''
    console.log('[db] Connected to MongoDB:', mongoose.connection.name || 'portfolio')
    return true
  } catch (err) {
    lastDbError = err?.message || 'MongoDB connection failed'
    console.error('[db] MongoDB connection failed:', lastDbError)
    return false
  }
}
