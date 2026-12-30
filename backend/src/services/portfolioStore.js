import { getDbStatus, isDbConnected } from '../config/db.js'
import { Portfolio } from '../models/Portfolio.js'
import { Skill } from '../models/Skill.js'
import { DEFAULT_PORTFOLIO_DOC, DEFAULT_SKILLS } from '../seed/defaultData.js'

let seeded = false

export async function ensureSeeded() {
  if (!isDbConnected() || seeded) return

  const existing = await Portfolio.findOne({ key: 'main' }).lean()
  if (!existing) {
    await Portfolio.create(DEFAULT_PORTFOLIO_DOC)
  }

  const skillCount = await Skill.countDocuments()
  if (skillCount === 0) {
    await Skill.insertMany(DEFAULT_SKILLS)
  }

  seeded = true
}

export async function getFullPortfolioPayload() {
  const status = getDbStatus()
  if (!status.dbConnected) {
    return {
      ...status,
      portfolio: DEFAULT_PORTFOLIO_DOC,
      skills: DEFAULT_SKILLS.map((skill, idx) => ({ ...skill, _id: `default-${idx}` })),
    }
  }

  await ensureSeeded()
  const [portfolio, skills] = await Promise.all([
    Portfolio.findOne({ key: 'main' }).lean(),
    Skill.find().sort({ category: 1, order: 1, createdAt: 1 }).lean(),
  ])

  return {
    ...status,
    portfolio: portfolio || DEFAULT_PORTFOLIO_DOC,
    skills,
  }
}

export async function resetPortfolioToDefaults() {
  await Portfolio.deleteMany({ key: 'main' })
  await Skill.deleteMany({})
  seeded = false
  await ensureSeeded()
  return getFullPortfolioPayload()
}
