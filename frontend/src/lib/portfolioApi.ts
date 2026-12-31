import { PORTFOLIO, type ExperienceItem, type Project, type SkillCategory } from '@/data/portfolio'
import { badgePalette } from '@/features/skills/badgePalette'

export type SkillCategoryId =
  | 'languages'
  | 'presentation'
  | 'application'
  | 'data'
  | 'workflow'
  | 'deployment'

export interface SkillDocument {
  _id: string
  name: string
  category: SkillCategoryId
  group?: string
  status: 'used' | 'learning'
  context: string
  accent: string
  logoKey?: string
  logoUrl?: string
  lightWell?: boolean
  order: number
  visible: boolean
}

export interface SectionVisibility {
  hero: boolean
  about: boolean
  skills: boolean
  projects: boolean
  experience: boolean
  journey: boolean
  activity: boolean
  footer: boolean
  showWorkflowAndDeployment?: boolean
}

export interface ComingSoonFlags {
  beyondCode: boolean
  projectsPage: boolean
}

export interface PortfolioPayloadData {
  profile: {
    name: string
    initials: string
    portraitUrl: string
    role: string
    direction: string
    stackSummary: string
    email: string
    emailIsPlaceholder: boolean
    location: string
    timezone: string
    availability: string
    resumeUrl: string
    heroHeadline: string
    heroDescription: string
  }
  socials: {
    github: { label: string; href: string; handle: string; isPlaceholder?: boolean }
    linkedin: { label: string; href: string; handle: string; isPlaceholder?: boolean }
  }
  about: {
    eyebrow: string
    heading: string
    paragraphs: string[]
    exploringNote: string
  }
  projects: {
    items: Project[]
  }
  experience: {
    items: ExperienceItem[]
  }
  contact: {
    headline: string
    description: string
  }
  sectionVisibility: SectionVisibility
  comingSoonPages: ComingSoonFlags
}

export interface PortfolioSnapshot {
  dbConnected: boolean
  dbConfigured?: boolean
  dbError?: string
  apiReachable: boolean
  portfolio: PortfolioPayloadData
  skills: SkillDocument[]
}

export const API_BASE = (import.meta.env.VITE_API_URL?.trim() || (import.meta.env.DEV ? 'http://localhost:5000' : '')).replace(/\/+$/, '')

export const AVAILABLE_LOGO_KEYS = [
  'javascript',
  'typescript',
  'cpp',
  'java',
  'c',
  'sql',
  'react',
  'html5',
  'css3',
  'tailwindcss',
  'bootstrap',
  'redux',
  'react-router',
  'nodejs',
  'express',
  'rest-api',
  'passport',
  'oauth',
  'mongodb',
  'mongoose',
  'postgresql',
  'mysql',
  'redis',
  'docker',
  'git',
  'github',
  'vscode',
  'devtools',
  'postman',
  'vitejs',
  'vercel',
  'render',
  'netlify',
  'groq',
  'system-design',
] as const

const CATEGORY_MAP: Record<string, SkillCategoryId> = {
  languages: 'languages',
  presentation: 'presentation',
  application: 'application',
  data: 'data',
  workflow: 'workflow',
  deployment: 'deployment',
  frontend: 'presentation',
  backend: 'application',
  databases: 'data',
  foundations: 'languages',
}

export function buildDefaultSnapshot(): PortfolioSnapshot {
  const skills: SkillDocument[] = []

  for (const rawCat of PORTFOLIO.skills.categories) {
    const cat = rawCat as SkillCategory
    const category: SkillCategoryId = CATEGORY_MAP[cat.id] ?? 'application'

    const list = cat.items ?? cat.groups?.flatMap((g) => g.items) ?? []
    list.forEach((item, idx) => {
      const pal = badgePalette(item.name)
      skills.push({
        _id: `local-${category}-${idx}-${item.name}`,
        name: item.name,
        category,
        group: item.group || '',
        status: item.status,
        context: item.context,
        accent: pal.accent,
        logoKey: pal.logos?.[0] || (item.name === 'System Design' ? 'system-design' : ''),
        logoUrl: '',
        lightWell: Boolean(pal.lightWell),
        order: idx,
        visible: true,
      })
    })
  }

  return {
    dbConnected: false,
    dbConfigured: false,
    dbError: '',
    apiReachable: false,
    portfolio: {
      profile: { ...PORTFOLIO.profile },
      socials: {
        github: { ...PORTFOLIO.socials.github },
        linkedin: { ...PORTFOLIO.socials.linkedin },
      },
      about: {
        eyebrow: '01 / ABOUT ME',
        heading: 'About me',
        paragraphs: [...PORTFOLIO.about.paragraphs],
        exploringNote: "I'm currently exploring TypeScript, Prisma, and system design.",
      },
      projects: {
        items: (PORTFOLIO.projects.items as Project[]).map((p) => ({
          ...p,
          stack: [...p.stack],
          implementation: [...p.implementation],
          challenges: p.challenges ? p.challenges.map((c) => ({ ...c })) : [],
          architecture: p.architecture ? p.architecture.map((a) => ({ ...a })) : [],
        })),
      },
      experience: {
        items: PORTFOLIO.experience.items.map((e) => ({
          ...e,
          responsibilities: [...e.responsibilities],
          technologies: [...e.technologies],
        })),
      },
      contact: { ...PORTFOLIO.contact },
      sectionVisibility: {
        hero: true,
        about: true,
        skills: true,
        projects: true,
        experience: true,
        journey: true,
        activity: true,
        footer: true,
        showWorkflowAndDeployment: false,
      },
      comingSoonPages: {
        beyondCode: true,
        projectsPage: false,
      },
    },
    skills,
  }
}

async function requestJson<T>(path: string, options?: RequestInit): Promise<T> {
  if (!API_BASE) throw new Error('The portfolio API is not configured for this build.')

  const res = await fetch(`${API_BASE}${path}`, {
    cache: 'no-store',
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data as T
}

export async function fetchPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  const res = await requestJson<{
    dbConnected: boolean
    dbConfigured?: boolean
    dbError?: string
    portfolio: PortfolioPayloadData
    skills: SkillDocument[]
  }>('/api/portfolio')

  const defaults = buildDefaultSnapshot()
  return {
    dbConnected: Boolean(res.dbConnected),
    dbConfigured: res.dbConfigured !== false,
    dbError: res.dbError || '',
    apiReachable: true,
    portfolio: {
      ...defaults.portfolio,
      ...res.portfolio,
      profile: { ...defaults.portfolio.profile, ...res.portfolio?.profile },
      socials: {
        github: { ...defaults.portfolio.socials.github, ...res.portfolio?.socials?.github },
        linkedin: { ...defaults.portfolio.socials.linkedin, ...res.portfolio?.socials?.linkedin },
      },
      about: { ...defaults.portfolio.about, ...res.portfolio?.about },
      contact: { ...defaults.portfolio.contact, ...res.portfolio?.contact },
      sectionVisibility: {
        ...defaults.portfolio.sectionVisibility,
        ...res.portfolio?.sectionVisibility,
      },
      comingSoonPages: {
        ...defaults.portfolio.comingSoonPages,
        ...res.portfolio?.comingSoonPages,
      },
    },
    skills: Array.isArray(res.skills) ? res.skills : defaults.skills,
  }
}

export async function adminLogin(email: string, password: string) {
  return requestJson<{ token: string; admin: { email: string } }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export async function checkAdminSession(token: string) {
  return requestJson<{ admin: { email: string } }>('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export async function savePortfolioSections(
  token: string,
  sections: Partial<PortfolioPayloadData>,
) {
  return requestJson<{ portfolio: PortfolioPayloadData }>('/api/admin/portfolio', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(sections),
  })
}

export async function createSkillCard(
  token: string,
  payload: Omit<SkillDocument, '_id'>,
) {
  return requestJson<{ skill: SkillDocument }>('/api/admin/skills', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}

export async function updateSkillCard(
  token: string,
  id: string,
  payload: Partial<Omit<SkillDocument, '_id'>>,
) {
  return requestJson<{ skill: SkillDocument }>(`/api/admin/skills/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(payload),
  })
}

export async function deleteSkillCard(token: string, id: string) {
  return requestJson<{ deletedId: string }>(`/api/admin/skills/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export const PORTFOLIO_SYNC_CHANNEL = 'portfolio-sync'
export const PORTFOLIO_SYNC_STORAGE_KEY = 'portfolio_last_saved_at'

export function notifyWebsiteUpdated() {
  const timestamp = String(Date.now())
  try {
    localStorage.setItem(PORTFOLIO_SYNC_STORAGE_KEY, timestamp)
  } catch {
    // Ignore storage quota / privacy mode failures
  }
  if (typeof BroadcastChannel !== 'undefined') {
    try {
      const channel = new BroadcastChannel(PORTFOLIO_SYNC_CHANNEL)
      channel.postMessage({ type: 'portfolio-updated', at: timestamp })
      channel.close()
    } catch {
      // Ignore BroadcastChannel unavailability
    }
  }
}

export async function resetPortfolioDefaults(token: string) {
  return requestJson<{
    dbConnected: boolean
    portfolio: PortfolioPayloadData
    skills: SkillDocument[]
  }>('/api/admin/reset', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
}
