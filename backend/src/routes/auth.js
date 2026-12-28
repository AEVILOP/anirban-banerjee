import express from 'express'
import bcrypt from 'bcryptjs'
import { requireAdmin, signAdminToken } from '../middleware/auth.js'

const router = express.Router()

router.post('/login', async (req, res) => {
  const { email = '', password = '' } = req.body || {}
  const configuredEmail = (process.env.ADMIN_EMAIL || 'anirbanbanerjee481@gmail.com').trim().toLowerCase()
  const configuredPassword = process.env.ADMIN_PASSWORD || 'ChangeMe123!'

  if (email.trim().toLowerCase() !== configuredEmail) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  const isHashed = configuredPassword.startsWith('$2a$') || configuredPassword.startsWith('$2b$')
  const valid = isHashed
    ? await bcrypt.compare(password, configuredPassword)
    : password === configuredPassword

  if (!valid) {
    return res.status(401).json({ error: 'Invalid email or password' })
  }

  const token = signAdminToken(configuredEmail)
  return res.json({ token, admin: { email: configuredEmail } })
})

router.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin })
})

export default router
