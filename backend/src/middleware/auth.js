import jwt from 'jsonwebtoken'

function getJwtSecret() {
  return process.env.JWT_SECRET || 'dev-portfolio-secret-change-in-env'
}

export function signAdminToken(email) {
  return jwt.sign({ role: 'admin', email }, getJwtSecret(), { expiresIn: '7d' })
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }

  const token = header.slice(7).trim()
  try {
    const decoded = jwt.verify(token, getJwtSecret())
    if (!decoded || decoded.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' })
    }
    req.admin = decoded
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}
