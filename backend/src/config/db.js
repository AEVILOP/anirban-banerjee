import mongoose from 'mongoose'

export function isDbConnected() {
  return mongoose.connection.readyState === 1
}

export async function connectDb(uri) {
  const trimmed = (uri || '').trim()
  if (!trimmed) {
    console.warn('[db] MONGODB_URI is empty in backend/.env — running in fallback preview mode until you paste your MongoDB URI.')
    return false
  }

  try {
    await mongoose.connect(trimmed, {
      serverSelectionTimeoutMS: 5000,
    })
    console.log('[db] Connected to MongoDB:', mongoose.connection.name || 'portfolio')
    return true
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err.message)
    return false
  }
}
