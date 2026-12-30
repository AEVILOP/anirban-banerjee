import express from 'express'
import { getDbStatus, isDbConnected } from '../config/db.js'
import { Portfolio } from '../models/Portfolio.js'
import { Skill } from '../models/Skill.js'
import { requireAdmin } from '../middleware/auth.js'
import {
  ensureSeeded,
  getFullPortfolioPayload,
  resetPortfolioToDefaults,
} from '../services/portfolioStore.js'

const router = express.Router()

const sseClients = new Set()

export function broadcastPortfolioUpdate(reason = 'saved') {
  const payload = `event: portfolio-updated\ndata: ${JSON.stringify({ reason, at: Date.now() })}\n\n`
  for (const res of sseClients) {
    try {
      res.write(payload)
    } catch {
      sseClients.delete(res)
    }
  }
}

router.get('/portfolio/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache, no-transform')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders?.()
  res.write(': connected\n\n')
  sseClients.add(res)

  const keepAlive = setInterval(() => {
    try {
      res.write(': ping\n\n')
    } catch {
      clearInterval(keepAlive)
      sseClients.delete(res)
    }
  }, 25000)

  req.on('close', () => {
    clearInterval(keepAlive)
    sseClients.delete(res)
  })
})

function requireDb(res) {
  if (!isDbConnected()) {
    const { dbConfigured, dbError } = getDbStatus()
    res.status(503).json({
      error: dbConfigured
        ? `MongoDB connection failed (${dbError || 'Atlas unreachable'}). Whitelist your current IP (or 0.0.0.0/0) in MongoDB Atlas Network Access.`
        : 'MongoDB is not connected. Paste your MONGODB_URI inside backend/.env and restart the backend server.',
    })
    return false
  }
  return true
}

router.get('/portfolio', async (_req, res) => {
  try {
    const payload = await getFullPortfolioPayload()
    res.json(payload)
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to load portfolio' })
  }
})

const EDITABLE_SECTIONS = [
  'profile',
  'socials',
  'about',
  'projects',
  'experience',
  'contact',
  'sectionVisibility',
  'comingSoonPages',
]

router.put('/admin/portfolio', requireAdmin, async (req, res) => {
  if (!requireDb(res)) return

  try {
    await ensureSeeded()
    const body = req.body || {}
    const update = {}
    for (const key of EDITABLE_SECTIONS) {
      if (body[key] !== undefined) {
        update[key] = body[key]
      }
    }

    const updated = await Portfolio.findOneAndUpdate(
      { key: 'main' },
      { $set: update },
      { new: true, upsert: true, runValidators: true },
    ).lean()

    broadcastPortfolioUpdate('portfolio-sections')
    res.json({ portfolio: updated })
  } catch (err) {
    res.status(400).json({ error: err.message || 'Failed to update portfolio' })
  }
})

router.post('/admin/skills', requireAdmin, async (req, res) => {
  if (!requireDb(res)) return

  try {
    await ensureSeeded()
    const {
      name,
      category = 'application',
      group = '',
      status = 'used',
      context = '',
      accent = '#171916',
      logoKey = '',
      logoUrl = '',
      lightWell = false,
      order,
      visible = true,
    } = req.body || {}

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Skill name is required' })
    }

    const countInCategory = await Skill.countDocuments({ category })
    const created = await Skill.create({
      name: String(name).trim(),
      category,
      group: String(group || '').trim(),
      status,
      context: String(context).trim(),
      accent: String(accent || '#171916').trim(),
      logoKey: String(logoKey || '').trim(),
      logoUrl: String(logoUrl || '').trim(),
      lightWell: Boolean(lightWell),
      order: Number.isFinite(Number(order)) ? Number(order) : countInCategory,
      visible: Boolean(visible),
    })

    broadcastPortfolioUpdate('skill-created')
    return res.status(201).json({ skill: created })
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to create skill card' })
  }
})

router.patch('/admin/skills/:id', requireAdmin, async (req, res) => {
  if (!requireDb(res)) return

  try {
    const allowed = [
      'name',
      'category',
      'group',
      'status',
      'context',
      'accent',
      'logoKey',
      'logoUrl',
      'lightWell',
      'order',
      'visible',
    ]
    const update = {}
    for (const key of allowed) {
      if (req.body?.[key] !== undefined) {
        update[key] = req.body[key]
      }
    }

    const updated = await Skill.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true, runValidators: true },
    ).lean()

    if (!updated) {
      return res.status(404).json({ error: 'Skill card not found' })
    }

    broadcastPortfolioUpdate('skill-updated')
    return res.json({ skill: updated })
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to update skill card' })
  }
})

router.delete('/admin/skills/:id', requireAdmin, async (req, res) => {
  if (!requireDb(res)) return

  try {
    const deleted = await Skill.findByIdAndDelete(req.params.id).lean()
    if (!deleted) {
      return res.status(404).json({ error: 'Skill card not found' })
    }
    broadcastPortfolioUpdate('skill-deleted')
    return res.json({ deletedId: req.params.id })
  } catch (err) {
    return res.status(400).json({ error: err.message || 'Failed to delete skill card' })
  }
})

router.post('/admin/reset', requireAdmin, async (_req, res) => {
  if (!requireDb(res)) return

  try {
    const payload = await resetPortfolioToDefaults()
    broadcastPortfolioUpdate('portfolio-reset')
    return res.json(payload)
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to reset defaults' })
  }
})

export default router
