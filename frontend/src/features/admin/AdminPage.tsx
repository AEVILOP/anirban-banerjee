import { type CSSProperties, useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, Check, Eye, EyeOff, LogOut, Pencil, Plus, RotateCcw, Save, Trash2 } from 'lucide-react'
import { usePortfolio } from '@/context/PortfolioContext'
import {
  API_BASE,
  AVAILABLE_LOGO_KEYS,
  adminLogin,
  checkAdminSession,
  createSkillCard,
  deleteSkillCard,
  notifyWebsiteUpdated,
  resetPortfolioDefaults,
  savePortfolioSections,
  updateSkillCard,
  type PortfolioPayloadData,
  type SkillCategoryId,
  type SkillDocument,
} from '@/lib/portfolioApi'
import TechnologyMark from '@/features/skills/TechnologyMark'
import type { ExperienceItem, Project } from '@/data/portfolio'
import './admin.css'

const TOKEN_KEY = 'portfolio_admin_token'

type AdminTab = 'profile' | 'about' | 'skills' | 'projects' | 'experience' | 'sections'

interface TechLayerMeta {
  id: SkillCategoryId
  code: string
  title: string
  subtitle: string
  suggestedGroups: string[]
}

const TECH_LAYERS: TechLayerMeta[] = [
  {
    id: 'languages',
    code: '01',
    title: 'Languages',
    subtitle: 'Web, systems, DSA, and query languages',
    suggestedGroups: ['Web & Runtime', 'Systems & DSA', 'Query Language'],
  },
  {
    id: 'presentation',
    code: '02',
    title: 'Presentation Layer · Frontend Engineering',
    subtitle: 'UI frameworks, styling systems, and state/routing',
    suggestedGroups: ['UI Frameworks & Markup', 'Styling Systems', 'State & Routing'],
  },
  {
    id: 'application',
    code: '03',
    title: 'Application Layer · Backend Engineering',
    subtitle: 'Runtime & frameworks, API design, and auth/security',
    suggestedGroups: ['Runtime & Frameworks', 'API Design & Architecture', 'Auth & Security'],
  },
  {
    id: 'data',
    code: '04',
    title: 'Data Layer · Data & Persistence',
    subtitle: 'NoSQL/ODM and relational SQL databases',
    suggestedGroups: ['NoSQL & ODM', 'Relational & SQL'],
  },
  {
    id: 'workflow',
    code: '05',
    title: 'Developer Workflow',
    subtitle: 'Version control, IDE tooling, and diagnostics',
    suggestedGroups: ['Version Control', 'IDE & Diagnostics'],
  },
  {
    id: 'deployment',
    code: '06',
    title: 'Deployment & Integrations',
    subtitle: 'Cloud hosting and AI integrations',
    suggestedGroups: ['Cloud Hosting', 'AI Services'],
  },
]

const ACCENT_PRESETS = ['#171916', '#B44332', '#2457A6', '#2D6A4F', '#C95B16', '#61DAFB', '#539E43', '#D82C20']

const EMPTY_SKILL: Omit<SkillDocument, '_id'> = {
  name: '',
  category: 'application',
  group: 'Runtime & Frameworks',
  status: 'used',
  context: '',
  accent: '#2457A6',
  logoKey: '',
  logoUrl: '',
  lightWell: false,
  order: 0,
  visible: true,
}

export function AdminPage({ onBackHome }: { onBackHome: () => void }) {
  const { portfolio, skills, dbConnected, dbConfigured, dbError, apiReachable, refreshPortfolio } =
    usePortfolio()

  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || '')
  const [authChecked, setAuthChecked] = useState(false)
  const [adminEmail, setAdminEmail] = useState('')

  const [loginEmail, setLoginEmail] = useState('anirbanbanerjee481@gmail.com')
  const [loginPassword, setLoginPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  const [tab, setTab] = useState<AdminTab>('profile')
  const [layerFilter, setLayerFilter] = useState<'all' | SkillCategoryId>('all')
  const [draft, setDraft] = useState<PortfolioPayloadData>(portfolio)
  const isDirty = JSON.stringify(draft) !== JSON.stringify(portfolio)

  const [newSkill, setNewSkill] = useState<Omit<SkillDocument, '_id'>>(EMPTY_SKILL)
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null)
  const [editSkillDraft, setEditSkillDraft] = useState<Omit<SkillDocument, '_id'>>(EMPTY_SKILL)

  useEffect(() => {
    if (!isDirty) {
      setDraft(portfolio)
    }
  }, [portfolio, isDirty])

  useEffect(() => {
    if (!token) {
      setAuthChecked(true)
      return
    }
    checkAdminSession(token)
      .then((res) => {
        setAdminEmail(res.admin.email)
        setAuthChecked(true)
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        setToken('')
        setAuthChecked(true)
      })
  }, [token])

  function flash(kind: 'ok' | 'err', text: string) {
    setNotice({ kind, text })
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev))
    }, 4500)
  }

  async function handleLogin(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setNotice(null)
    try {
      const res = await adminLogin(loginEmail, loginPassword)
      localStorage.setItem(TOKEN_KEY, res.token)
      setToken(res.token)
      setAdminEmail(res.admin.email)
      setLoginPassword('')
      flash('ok', 'Signed in to Portfolio Admin.')
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY)
    setToken('')
    setAdminEmail('')
  }

  async function saveSections(sections: Partial<PortfolioPayloadData>, message: string) {
    if (!token) return
    setBusy(true)
    try {
      await savePortfolioSections(token, sections)
      await refreshPortfolio()
      notifyWebsiteUpdated()
      flash('ok', `${message} Live site refreshed.`)
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleCreateSkill(event: FormEvent) {
    event.preventDefault()
    if (!token || !newSkill.name.trim()) return
    setBusy(true)
    try {
      await createSkillCard(token, newSkill)
      setNewSkill(EMPTY_SKILL)
      await refreshPortfolio()
      notifyWebsiteUpdated()
      flash('ok', `Added "${newSkill.name}" card. Live site refreshed.`)
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Could not create card')
    } finally {
      setBusy(false)
    }
  }

  async function handleSaveEditedSkill(id: string) {
    if (!token) return
    setBusy(true)
    try {
      await updateSkillCard(token, id, editSkillDraft)
      setEditingSkillId(null)
      await refreshPortfolio()
      notifyWebsiteUpdated()
      flash('ok', 'Tech Stack card saved. Live site refreshed.')
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Update failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleSaveAndSyncTechStack() {
    if (!token) return
    if (editingSkillId) {
      await handleSaveEditedSkill(editingSkillId)
      return
    }
    setBusy(true)
    try {
      await refreshPortfolio()
      notifyWebsiteUpdated()
      flash('ok', 'Tech Stack synced and live website refreshed.')
    } finally {
      setBusy(false)
    }
  }

  async function handleToggleSkillVisibility(skill: SkillDocument) {
    if (!token) return
    setBusy(true)
    try {
      await updateSkillCard(token, skill._id, { visible: !skill.visible })
      await refreshPortfolio()
      notifyWebsiteUpdated()
      flash('ok', `${skill.name} ${skill.visible ? 'hidden' : 'shown'}. Live site refreshed.`)
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Update failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleDeleteSkill(skill: SkillDocument) {
    if (!token) return
    setBusy(true)
    try {
      await deleteSkillCard(token, skill._id)
      await refreshPortfolio()
      notifyWebsiteUpdated()
      flash('ok', `Deleted "${skill.name}". Live site refreshed.`)
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setBusy(false)
    }
  }

  async function handleReset() {
    if (!token) return
    setBusy(true)
    try {
      const resetRes = await resetPortfolioDefaults(token)
      setDraft(resetRes.portfolio)
      await refreshPortfolio()
      notifyWebsiteUpdated()
      flash('ok', 'Portfolio reset to defaults and live site refreshed.')
    } catch (err) {
      flash('err', err instanceof Error ? err.message : 'Reset failed')
    } finally {
      setBusy(false)
    }
  }

  function addProject() {
    const idx = String(draft.projects.items.length + 1).padStart(2, '0')
    const item: Project = {
      id: `project-${Date.now()}`,
      index: idx,
      title: 'New Project',
      category: 'Full-Stack',
      featured: false,
      isPlaceholder: false,
      status: 'Live project',
      tagline: '',
      problem: '',
      stack: ['React', 'Node.js', 'MongoDB'],
      contribution: '',
      implementation: [],
      challenges: [],
      architecture: [],
      githubUrl: '',
      liveUrl: '',
      mediaUrl: '',
      mediaType: 'auto',
      note: '',
    }
    setDraft((prev) => ({
      ...prev,
      projects: { items: [...prev.projects.items, item] },
    }))
  }

  function updateProjectField(index: number, patch: Partial<Project>) {
    setDraft((prev) => ({
      ...prev,
      projects: {
        items: prev.projects.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
      },
    }))
  }

  function removeProject(index: number) {
    setDraft((prev) => ({
      ...prev,
      projects: { items: prev.projects.items.filter((_, i) => i !== index) },
    }))
  }

  function addExperience() {
    const item: ExperienceItem = {
      id: `exp-${Date.now()}`,
      type: 'work',
      period: '2025 – Present',
      role: 'Software Developer',
      organization: 'Company Name',
      location: 'Remote',
      isPlaceholder: false,
      summary: '',
      responsibilities: [],
      technologies: [],
      lessons: '',
    }
    setDraft((prev) => ({
      ...prev,
      experience: { items: [...prev.experience.items, item] },
    }))
  }

  function updateExperienceField(index: number, patch: Partial<ExperienceItem>) {
    setDraft((prev) => ({
      ...prev,
      experience: {
        items: prev.experience.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
      },
    }))
  }

  function removeExperience(index: number) {
    setDraft((prev) => ({
      ...prev,
      experience: { items: prev.experience.items.filter((_, i) => i !== index) },
    }))
  }

  return (
    <div className="admin-page">
      <div className="container">
        <header className="admin-topbar">
          <div className="admin-title-group">
            <button type="button" className="admin-back" onClick={onBackHome}>
              <ArrowLeft size={14} aria-hidden="true" />
              <span>View live portfolio</span>
            </button>
            <h1>
              Admin Console<span aria-hidden="true">.</span>
            </h1>
          </div>

          <div className="admin-status-cluster">
            <span className="admin-badge" data-ok={apiReachable ? 'true' : 'false'}>
              API: {apiReachable ? 'Online' : 'Offline'}
            </span>
            <span className="admin-badge" data-ok={dbConnected ? 'true' : 'false'}>
              MongoDB:{' '}
              {!apiReachable
                ? 'API Offline'
                : dbConnected
                  ? 'Connected'
                  : dbConfigured
                    ? 'Atlas IP Blocked'
                    : 'URI Not Set'}
            </span>
            {token && authChecked && isDirty && (
              <button
                type="button"
                className="button button-primary admin-logout"
                disabled={busy || !dbConnected}
                onClick={() => void saveSections(draft, 'All pending changes saved.')}
              >
                <Save size={14} aria-hidden="true" />
                <span>Save All Pending</span>
              </button>
            )}
            {token && authChecked && (
              <button type="button" className="button button-outline admin-logout" onClick={handleLogout}>
                <LogOut size={15} aria-hidden="true" />
                <span>Sign out</span>
              </button>
            )}
          </div>
        </header>

        {!apiReachable ? (
          <div className="admin-banner admin-banner--warn" role="status">
            <strong>Backend server offline.</strong> Cannot reach <code>{API_BASE}</code>.
          </div>
        ) : (
          !dbConnected && (
            <div className="admin-banner admin-banner--warn" role="status">
              {dbConfigured ? (
                <>
                  <strong>MongoDB Atlas disconnected (showing fallback defaults):</strong>{' '}
                  {dbError || 'Could not reach cluster.'} Add your current IP (or{' '}
                  <code>0.0.0.0/0</code>) in{' '}
                  <strong>MongoDB Atlas → Network Access</strong> — the backend retries
                  automatically every 15s.
                </>
              ) : (
                <>
                  <strong>MongoDB URL pending:</strong> Paste your <code>MONGODB_URI</code> inside{' '}
                  <code>backend/.env</code> and restart the backend server to persist changes.
                </>
              )}
            </div>
          )
        )}

        {notice && (
          <div className={`admin-banner admin-banner--${notice.kind}`} role="status">
            {notice.text}
          </div>
        )}

        {!token ? (
          <section className="admin-login-card" aria-label="Admin login">
            <h2>Sign in to edit portfolio</h2>
            <p className="admin-help">
              Uses credentials configured in <code>backend/.env</code>.
            </p>
            <form className="admin-form" onSubmit={handleLogin}>
              <label className="admin-field">
                <span>Admin Email</span>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </label>
              <label className="admin-field">
                <span>Password</span>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </label>
              <button type="submit" className="button button-primary" disabled={busy}>
                {busy ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </section>
        ) : (
          <div className="admin-shell">
            <div className="admin-tabs" role="tablist" aria-label="Portfolio sections step by step">
              {(
                [
                  ['profile', '01 · Hero & Profile'],
                  ['about', '02 · About & Contact'],
                  ['skills', '03 · Tech Stack'],
                  ['projects', '04 · Projects'],
                  ['experience', '05 · Experience & Journey'],
                  ['sections', '06 · Visibility & Reset'],
                ] as Array<[AdminTab, string]>
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={tab === id}
                  data-active={tab === id ? 'true' : 'false'}
                  className="admin-tab"
                  onClick={() => setTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === 'skills' && (
              <div className="admin-panel-stack">
                <form className="admin-card" onSubmit={handleCreateSkill}>
                  <div className="admin-card-head">
                    <h2>Add Tech Stack Card</h2>
                    <span className="admin-mono">Single layout · Auto-places in chosen category</span>
                  </div>
                  <div className="admin-grid-3">
                    <label className="admin-field">
                      <span>Technology Name *</span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Redis"
                        value={newSkill.name}
                        onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Category Layer</span>
                      <select
                        value={newSkill.category}
                        onChange={(e) => {
                          const cat = e.target.value as SkillCategoryId
                          const suggested = TECH_LAYERS.find((l) => l.id === cat)?.suggestedGroups[0] || ''
                          setNewSkill({ ...newSkill, category: cat, group: suggested })
                        }}
                      >
                        {TECH_LAYERS.map((layer) => (
                          <option key={layer.id} value={layer.id}>
                            {layer.code} · {layer.title}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="admin-field">
                      <span>Status</span>
                      <select
                        value={newSkill.status}
                        onChange={(e) =>
                          setNewSkill({ ...newSkill, status: e.target.value as 'used' | 'learning' })
                        }
                      >
                        <option value="used">Used in production / projects</option>
                        <option value="learning">Currently learning</option>
                      </select>
                    </label>
                  </div>

                  <div className="admin-grid-2">
                    <label className="admin-field">
                      <span>Engineering Sub-Group</span>
                      <input
                        type="text"
                        list={`groups-new-${newSkill.category}`}
                        placeholder="e.g. Runtime & Frameworks, Auth & Security..."
                        value={newSkill.group || ''}
                        onChange={(e) => setNewSkill({ ...newSkill, group: e.target.value })}
                      />
                      <datalist id={`groups-new-${newSkill.category}`}>
                        {(TECH_LAYERS.find((l) => l.id === newSkill.category)?.suggestedGroups ?? []).map(
                          (g) => (
                            <option key={g} value={g} />
                          ),
                        )}
                      </datalist>
                    </label>
                    <label className="admin-field">
                      <span>Display Order</span>
                      <input
                        type="number"
                        value={newSkill.order}
                        onChange={(e) =>
                          setNewSkill({ ...newSkill, order: Number(e.target.value) || 0 })
                        }
                      />
                    </label>
                  </div>

                  <div className="admin-grid-3">
                    <label className="admin-field">
                      <span>Built-in Logo</span>
                      <select
                        value={newSkill.logoKey || ''}
                        onChange={(e) => setNewSkill({ ...newSkill, logoKey: e.target.value })}
                      >
                        <option value="">Auto / Default Icon</option>
                        {AVAILABLE_LOGO_KEYS.map((key) => (
                          <option key={key} value={key}>
                            {key}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="admin-field">
                      <span>Custom Logo URL (optional)</span>
                      <input
                        type="url"
                        placeholder="https://.../icon.svg"
                        value={newSkill.logoUrl || ''}
                        onChange={(e) => setNewSkill({ ...newSkill, logoUrl: e.target.value })}
                      />
                    </label>
                    <label className="admin-field">
                      <span>Accent Color</span>
                      <div className="admin-color-row">
                        <input
                          type="color"
                          value={newSkill.accent || '#171916'}
                          onChange={(e) => setNewSkill({ ...newSkill, accent: e.target.value })}
                        />
                        <input
                          type="text"
                          value={newSkill.accent}
                          onChange={(e) => setNewSkill({ ...newSkill, accent: e.target.value })}
                        />
                      </div>
                    </label>
                  </div>

                  <div className="admin-swatches">
                    {ACCENT_PRESETS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        className="admin-swatch"
                        style={{ background: hex }}
                        aria-label={`Use color ${hex}`}
                        onClick={() => setNewSkill({ ...newSkill, accent: hex })}
                      />
                    ))}
                  </div>

                  <label className="admin-field">
                    <span>Back-of-card Bio / Context</span>
                    <input
                      type="text"
                      placeholder="Short engineering note shown when flipped"
                      value={newSkill.context}
                      onChange={(e) => setNewSkill({ ...newSkill, context: e.target.value })}
                    />
                  </label>

                  <div className="admin-inline-options">
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={Boolean(newSkill.lightWell)}
                        onChange={(e) => setNewSkill({ ...newSkill, lightWell: e.target.checked })}
                      />
                      <span>Use light badge circle behind dark logo</span>
                    </label>
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={newSkill.visible}
                        onChange={(e) => setNewSkill({ ...newSkill, visible: e.target.checked })}
                      />
                      <span>Visible on portfolio</span>
                    </label>
                  </div>

                  <div className="admin-actions-row">
                    <button type="submit" className="button button-primary" disabled={busy || !dbConnected}>
                      <Plus size={16} aria-hidden="true" />
                      <span>Create Hanging Card</span>
                    </button>
                  </div>
                </form>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <div>
                      <h2>Existing Tech Stack Cards ({skills.length})</h2>
                      <span className="admin-mono">Categorized identically across every layer · {adminEmail}</span>
                    </div>
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={busy || !dbConnected}
                      onClick={() => void handleSaveAndSyncTechStack()}
                    >
                      <Save size={15} aria-hidden="true" />
                      <span>{editingSkillId ? 'Save Editing Card' : 'Save & Refresh Site'}</span>
                    </button>
                  </div>

                  <div className="admin-layer-filter" role="group" aria-label="Filter by architecture layer">
                    <button
                      type="button"
                      className="admin-layer-chip"
                      data-active={layerFilter === 'all' ? 'true' : 'false'}
                      onClick={() => setLayerFilter('all')}
                    >
                      All Layers ({skills.length})
                    </button>
                    {TECH_LAYERS.map((layer) => {
                      const count = skills.filter((s) => s.category === layer.id).length
                      return (
                        <button
                          key={layer.id}
                          type="button"
                          className="admin-layer-chip"
                          data-active={layerFilter === layer.id ? 'true' : 'false'}
                          onClick={() => setLayerFilter(layer.id)}
                        >
                          {layer.code} · {layer.title.split(' · ')[0]} ({count})
                        </button>
                      )
                    })}
                  </div>

                  {TECH_LAYERS.filter((layer) => layerFilter === 'all' || layer.id === layerFilter).map(
                    (layer) => {
                      const layerSkills = skills
                        .filter((s) => s.category === layer.id)
                        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

                      if (layerSkills.length === 0 && layerFilter === 'all') return null

                      const groupedMap = new Map<string, SkillDocument[]>()
                      for (const item of layerSkills) {
                        const grp = item.group?.trim() || 'General'
                        const arr = groupedMap.get(grp) || []
                        arr.push(item)
                        groupedMap.set(grp, arr)
                      }

                      return (
                        <div key={layer.id} className="admin-layer-section">
                          <div className="admin-layer-heading">
                            <h3>
                              <span className="admin-layer-code">{layer.code}</span>
                              <span>{layer.title}</span>
                            </h3>
                            <span className="admin-mono">
                              {layer.subtitle} · {layerSkills.length} cards
                            </span>
                          </div>

                          {layerSkills.length === 0 ? (
                            <p className="admin-mono">No cards in this layer yet.</p>
                          ) : (
                            Array.from(groupedMap.entries()).map(([groupName, groupSkills]) => (
                              <div key={groupName} className="admin-subgroup">
                                <div className="admin-subgroup-label">{groupName}</div>
                                <div className="admin-skill-list">
                                  {groupSkills.map((skill) => {
                                    const isEditing = editingSkillId === skill._id
                                    return (
                                      <div
                                        key={skill._id}
                                        className="admin-skill-row"
                                        style={{ '--row-accent': skill.accent } as CSSProperties}
                                      >
                                        {isEditing ? (
                                          <div className="admin-skill-edit">
                                            <div className="admin-grid-3">
                                              <label className="admin-field">
                                                <span>Name</span>
                                                <input
                                                  type="text"
                                                  value={editSkillDraft.name}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      name: e.target.value,
                                                    })
                                                  }
                                                />
                                              </label>
                                              <label className="admin-field">
                                                <span>Category Layer</span>
                                                <select
                                                  value={editSkillDraft.category}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      category: e.target.value as SkillCategoryId,
                                                    })
                                                  }
                                                >
                                                  {TECH_LAYERS.map((l) => (
                                                    <option key={l.id} value={l.id}>
                                                      {l.code} · {l.title}
                                                    </option>
                                                  ))}
                                                </select>
                                              </label>
                                              <label className="admin-field">
                                                <span>Engineering Sub-Group</span>
                                                <input
                                                  type="text"
                                                  list={`groups-edit-${editSkillDraft.category}`}
                                                  value={editSkillDraft.group || ''}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      group: e.target.value,
                                                    })
                                                  }
                                                />
                                                <datalist id={`groups-edit-${editSkillDraft.category}`}>
                                                  {(
                                                    TECH_LAYERS.find(
                                                      (l) => l.id === editSkillDraft.category,
                                                    )?.suggestedGroups ?? []
                                                  ).map((g) => (
                                                    <option key={g} value={g} />
                                                  ))}
                                                </datalist>
                                              </label>
                                            </div>
                                            <div className="admin-grid-3">
                                              <label className="admin-field">
                                                <span>Status</span>
                                                <select
                                                  value={editSkillDraft.status}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      status: e.target.value as 'used' | 'learning',
                                                    })
                                                  }
                                                >
                                                  <option value="used">Used in production</option>
                                                  <option value="learning">Currently learning</option>
                                                </select>
                                              </label>
                                              <label className="admin-field">
                                                <span>Built-in Logo</span>
                                                <select
                                                  value={editSkillDraft.logoKey || ''}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      logoKey: e.target.value,
                                                    })
                                                  }
                                                >
                                                  <option value="">Auto / Default</option>
                                                  {AVAILABLE_LOGO_KEYS.map((key) => (
                                                    <option key={key} value={key}>
                                                      {key}
                                                    </option>
                                                  ))}
                                                </select>
                                              </label>
                                              <label className="admin-field">
                                                <span>Accent Color</span>
                                                <input
                                                  type="text"
                                                  value={editSkillDraft.accent}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      accent: e.target.value,
                                                    })
                                                  }
                                                />
                                              </label>
                                            </div>
                                            <div className="admin-grid-2">
                                              <label className="admin-field">
                                                <span>Custom Logo URL</span>
                                                <input
                                                  type="url"
                                                  value={editSkillDraft.logoUrl || ''}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      logoUrl: e.target.value,
                                                    })
                                                  }
                                                />
                                              </label>
                                              <label className="admin-field">
                                                <span>Order</span>
                                                <input
                                                  type="number"
                                                  value={editSkillDraft.order}
                                                  onChange={(e) =>
                                                    setEditSkillDraft({
                                                      ...editSkillDraft,
                                                      order: Number(e.target.value) || 0,
                                                    })
                                                  }
                                                />
                                              </label>
                                            </div>
                                            <label className="admin-field">
                                              <span>Context</span>
                                              <input
                                                type="text"
                                                value={editSkillDraft.context}
                                                onChange={(e) =>
                                                  setEditSkillDraft({
                                                    ...editSkillDraft,
                                                    context: e.target.value,
                                                  })
                                                }
                                              />
                                            </label>
                                            <div className="admin-actions-row">
                                              <button
                                                type="button"
                                                className="button button-primary"
                                                disabled={busy}
                                                onClick={() => handleSaveEditedSkill(skill._id)}
                                              >
                                                <Check size={15} aria-hidden="true" /> Save Card
                                              </button>
                                              <button
                                                type="button"
                                                className="button button-outline"
                                                onClick={() => setEditingSkillId(null)}
                                              >
                                                Cancel
                                              </button>
                                            </div>
                                          </div>
                                        ) : (
                                          <>
                                            <div className="admin-skill-info">
                                              <span
                                                className="admin-skill-icon"
                                                style={{ '--skill-accent': skill.accent } as CSSProperties}
                                                aria-hidden="true"
                                              >
                                                <TechnologyMark
                                                  name={skill.name}
                                                  logoKey={skill.logoKey}
                                                  logoUrl={skill.logoUrl}
                                                  lightWell={skill.lightWell}
                                                  accent={skill.accent}
                                                />
                                              </span>
                                              <div>
                                                <div className="admin-skill-title-row">
                                                  <strong>{skill.name}</strong>
                                                  <span
                                                    className={`admin-status-pill admin-status-pill--${skill.status}`}
                                                  >
                                                    {skill.status}
                                                  </span>
                                                  {!skill.visible && (
                                                    <span className="admin-status-pill admin-status-pill--hidden">
                                                      hidden
                                                    </span>
                                                  )}
                                                </div>
                                                <p>
                                                  {skill.group || layer.title} · order {skill.order}
                                                  {skill.context ? ` · ${skill.context}` : ''}
                                                </p>
                                              </div>
                                            </div>
                                            <div className="admin-row-btns">
                                              <button
                                                type="button"
                                                className="admin-mini-btn admin-mini-btn--edit"
                                                disabled={busy || !dbConnected}
                                                onClick={() => {
                                                  setEditingSkillId(skill._id)
                                                  setEditSkillDraft({
                                                    name: skill.name,
                                                    category: skill.category,
                                                    group: skill.group || '',
                                                    status: skill.status,
                                                    context: skill.context,
                                                    accent: skill.accent,
                                                    logoKey: skill.logoKey || '',
                                                    logoUrl: skill.logoUrl || '',
                                                    lightWell: Boolean(skill.lightWell),
                                                    order: skill.order,
                                                    visible: skill.visible,
                                                  })
                                                }}
                                              >
                                                <Pencil size={13} aria-hidden="true" />
                                                <span>Edit</span>
                                              </button>
                                              <button
                                                type="button"
                                                className="admin-mini-btn admin-mini-btn--visibility"
                                                disabled={busy || !dbConnected}
                                                onClick={() => handleToggleSkillVisibility(skill)}
                                              >
                                                {skill.visible ? (
                                                  <EyeOff size={13} aria-hidden="true" />
                                                ) : (
                                                  <Eye size={13} aria-hidden="true" />
                                                )}
                                                <span>{skill.visible ? 'Hide' : 'Show'}</span>
                                              </button>
                                              <button
                                                type="button"
                                                className="admin-mini-btn admin-mini-btn--danger"
                                                disabled={busy || !dbConnected}
                                                aria-label={`Delete ${skill.name}`}
                                                onClick={() => handleDeleteSkill(skill)}
                                              >
                                                <Trash2 size={14} aria-hidden="true" />
                                              </button>
                                            </div>
                                          </>
                                        )}
                                      </div>
                                    )
                                  })}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      )
                    },
                  )}
                <div className="admin-actions-row">
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={busy || !dbConnected}
                    onClick={() => void handleSaveAndSyncTechStack()}
                  >
                    <Save size={15} aria-hidden="true" />
                    <span>{editingSkillId ? 'Save Editing Card' : 'Save & Refresh Site'}</span>
                  </button>
                </div>
                </div>
              </div>
            )}

            {tab === 'profile' && (
              <form
                className="admin-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  void saveSections(
                    { profile: draft.profile, socials: draft.socials },
                    'Profile & social links saved.',
                  )
                }}
              >
                <div className="admin-card-head">
                  <h2>Profile, Hero & Social Links</h2>
                  <button type="submit" className="button button-primary" disabled={busy || !dbConnected}>
                    <Save size={15} aria-hidden="true" />
                    <span>Save Profile & Socials</span>
                  </button>
                </div>
                <div className="admin-grid-3">
                  <label className="admin-field">
                    <span>Full Name</span>
                    <input
                      type="text"
                      value={draft.profile.name}
                      onChange={(e) =>
                        setDraft({ ...draft, profile: { ...draft.profile, name: e.target.value } })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Initials</span>
                    <input
                      type="text"
                      value={draft.profile.initials}
                      onChange={(e) =>
                        setDraft({ ...draft, profile: { ...draft.profile, initials: e.target.value } })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Email</span>
                    <input
                      type="email"
                      value={draft.profile.email}
                      onChange={(e) =>
                        setDraft({ ...draft, profile: { ...draft.profile, email: e.target.value } })
                      }
                    />
                  </label>
                </div>

                <div className="admin-grid-3">
                  <label className="admin-field">
                    <span>Role</span>
                    <input
                      type="text"
                      value={draft.profile.role}
                      onChange={(e) =>
                        setDraft({ ...draft, profile: { ...draft.profile, role: e.target.value } })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Direction / Focus</span>
                    <input
                      type="text"
                      value={draft.profile.direction}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          profile: { ...draft.profile, direction: e.target.value },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Core Stack Label</span>
                    <input
                      type="text"
                      value={draft.profile.stackSummary}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          profile: { ...draft.profile, stackSummary: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <div className="admin-grid-3">
                  <label className="admin-field">
                    <span>Location</span>
                    <input
                      type="text"
                      value={draft.profile.location}
                      onChange={(e) =>
                        setDraft({ ...draft, profile: { ...draft.profile, location: e.target.value } })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Timezone</span>
                    <input
                      type="text"
                      value={draft.profile.timezone}
                      onChange={(e) =>
                        setDraft({ ...draft, profile: { ...draft.profile, timezone: e.target.value } })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Résumé PDF URL</span>
                    <input
                      type="text"
                      placeholder="/resume.pdf or external URL"
                      value={draft.profile.resumeUrl}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          profile: { ...draft.profile, resumeUrl: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span>Hero Headline</span>
                  <input
                    type="text"
                    value={draft.profile.heroHeadline}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, heroHeadline: e.target.value },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span>Profile / Résumé Summary Description</span>
                  <textarea
                    rows={3}
                    value={draft.profile.heroDescription}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, heroDescription: e.target.value },
                      })
                    }
                  />
                </label>

                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span>GitHub URL</span>
                    <input
                      type="url"
                      value={draft.socials.github.href}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          socials: {
                            ...draft.socials,
                            github: { ...draft.socials.github, href: e.target.value },
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>GitHub Handle Display</span>
                    <input
                      type="text"
                      value={draft.socials.github.handle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          socials: {
                            ...draft.socials,
                            github: { ...draft.socials.github, handle: e.target.value },
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>LinkedIn URL</span>
                    <input
                      type="url"
                      value={draft.socials.linkedin.href}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          socials: {
                            ...draft.socials,
                            linkedin: { ...draft.socials.linkedin, href: e.target.value },
                          },
                        })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>LinkedIn Handle Display</span>
                    <input
                      type="text"
                      value={draft.socials.linkedin.handle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          socials: {
                            ...draft.socials,
                            linkedin: { ...draft.socials.linkedin, handle: e.target.value },
                          },
                        })
                      }
                    />
                  </label>
                </div>

                <div className="admin-actions-row">
                  <button type="submit" className="button button-primary" disabled={busy || !dbConnected}>
                    <Save size={15} aria-hidden="true" />
                    <span>Save Profile & Socials</span>
                  </button>
                </div>
              </form>
            )}

            {tab === 'about' && (
              <form
                className="admin-card"
                onSubmit={(e) => {
                  e.preventDefault()
                  void saveSections(
                    { about: draft.about, contact: draft.contact },
                    'About & Contact copy updated.',
                  )
                }}
              >
                <div className="admin-card-head">
                  <h2>About Me & Contact Copy</h2>
                  <button type="submit" className="button button-primary" disabled={busy || !dbConnected}>
                    <Save size={15} aria-hidden="true" />
                    <span>Save About & Contact</span>
                  </button>
                </div>
                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span>About Eyebrow</span>
                    <input
                      type="text"
                      value={draft.about.eyebrow}
                      onChange={(e) =>
                        setDraft({ ...draft, about: { ...draft.about, eyebrow: e.target.value } })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>About Heading</span>
                    <input
                      type="text"
                      value={draft.about.heading}
                      onChange={(e) =>
                        setDraft({ ...draft, about: { ...draft.about, heading: e.target.value } })
                      }
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span>About Paragraphs (one paragraph per line)</span>
                  <textarea
                    rows={4}
                    value={draft.about.paragraphs.join('\n')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        about: {
                          ...draft.about,
                          paragraphs: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                        },
                      })
                    }
                  />
                </label>

                <label className="admin-field">
                  <span>Currently Exploring Note</span>
                  <input
                    type="text"
                    value={draft.about.exploringNote}
                    onChange={(e) =>
                      setDraft({ ...draft, about: { ...draft.about, exploringNote: e.target.value } })
                    }
                  />
                </label>

                <div className="admin-grid-2">
                  <label className="admin-field">
                    <span>Contact Headline</span>
                    <input
                      type="text"
                      value={draft.contact.headline}
                      onChange={(e) =>
                        setDraft({ ...draft, contact: { ...draft.contact, headline: e.target.value } })
                      }
                    />
                  </label>
                  <label className="admin-field">
                    <span>Availability Status</span>
                    <input
                      type="text"
                      value={draft.profile.availability}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          profile: { ...draft.profile, availability: e.target.value },
                        })
                      }
                    />
                  </label>
                </div>

                <label className="admin-field">
                  <span>Contact Description</span>
                  <textarea
                    rows={2}
                    value={draft.contact.description}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        contact: { ...draft.contact, description: e.target.value },
                      })
                    }
                  />
                </label>

                <div className="admin-actions-row">
                  <button type="submit" className="button button-primary" disabled={busy || !dbConnected}>
                    <Save size={15} aria-hidden="true" />
                    <span>Save About & Contact</span>
                  </button>
                </div>
              </form>
            )}

            {tab === 'projects' && (
              <div className="admin-panel-stack">
                <div className="admin-card">
                  <div className="admin-card-head">
                    <h2>Projects ({draft.projects.items.length})</h2>
                    <div className="admin-row-btns">
                      <button type="button" className="button button-outline" onClick={addProject}>
                        <Plus size={15} aria-hidden="true" /> Add Project
                      </button>
                      <button
                        type="button"
                        className="button button-primary"
                        disabled={busy || !dbConnected}
                        onClick={() =>
                          void saveSections({ projects: draft.projects }, 'Projects saved to MongoDB.')
                        }
                      >
                        <Save size={15} aria-hidden="true" /> Save All Projects
                      </button>
                    </div>
                  </div>

                  <div className="admin-items-list">
                    {draft.projects.items.map((proj, idx) => (
                      <div key={proj.id} className="admin-subcard">
                        <div className="admin-subcard-head">
                          <strong>
                            {proj.index} · {proj.title}
                          </strong>
                          <button
                            type="button"
                            className="admin-mini-btn admin-mini-btn--danger"
                            onClick={() => removeProject(idx)}
                          >
                            Remove
                          </button>
                        </div>

                        <div className="admin-grid-3">
                          <label className="admin-field">
                            <span>Index</span>
                            <input
                              type="text"
                              value={proj.index}
                              onChange={(e) => updateProjectField(idx, { index: e.target.value })}
                            />
                          </label>
                          <label className="admin-field">
                            <span>Title</span>
                            <input
                              type="text"
                              value={proj.title}
                              onChange={(e) => updateProjectField(idx, { title: e.target.value })}
                            />
                          </label>
                          <label className="admin-field">
                            <span>Category</span>
                            <select
                              value={proj.category}
                              onChange={(e) =>
                                updateProjectField(idx, {
                                  category: e.target.value as Project['category'],
                                })
                              }
                            >
                              <option value="Full-Stack">Full-Stack</option>
                              <option value="Backend">Backend</option>
                              <option value="Systems">Systems</option>
                            </select>
                          </label>
                        </div>

                        <label className="admin-field">
                          <span>Tagline</span>
                          <input
                            type="text"
                            value={proj.tagline}
                            onChange={(e) => updateProjectField(idx, { tagline: e.target.value })}
                          />
                        </label>

                        <label className="admin-field">
                          <span>Stack Tags (comma-separated)</span>
                          <input
                            type="text"
                            value={proj.stack.join(', ')}
                            onChange={(e) =>
                              updateProjectField(idx, {
                                stack: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                          />
                        </label>

                        <label className="admin-field">
                          <span>Implementation Notes (one per line)</span>
                          <textarea
                            rows={3}
                            value={proj.implementation.join('\n')}
                            onChange={(e) =>
                              updateProjectField(idx, {
                                implementation: e.target.value
                                  .split('\n')
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                            }
                          />
                        </label>

                        <div className="admin-grid-2">
                          <label className="admin-field">
                            <span>Preview Image or Video URL (right card)</span>
                            <input
                              type="url"
                              placeholder="https://.../preview.mp4 or .png/.jpg"
                              value={proj.mediaUrl || ''}
                              onChange={(e) => updateProjectField(idx, { mediaUrl: e.target.value })}
                            />
                          </label>
                          <label className="admin-field">
                            <span>Preview Media Type</span>
                            <select
                              value={proj.mediaType || 'auto'}
                              onChange={(e) =>
                                updateProjectField(idx, {
                                  mediaType: e.target.value as 'auto' | 'image' | 'video',
                                })
                              }
                            >
                              <option value="auto">Auto detect (by URL extension)</option>
                              <option value="image">Image</option>
                              <option value="video">Video (.mp4 / .webm)</option>
                            </select>
                          </label>
                        </div>

                        <div className="admin-grid-2">
                          <label className="admin-field">
                            <span>GitHub Repo URL</span>
                            <input
                              type="url"
                              placeholder="https://github.com/..."
                              value={proj.githubUrl || ''}
                              onChange={(e) => updateProjectField(idx, { githubUrl: e.target.value })}
                            />
                          </label>
                          <label className="admin-field">
                            <span>Live Preview URL</span>
                            <input
                              type="url"
                              placeholder="https://..."
                              value={proj.liveUrl || ''}
                              onChange={(e) => updateProjectField(idx, { liveUrl: e.target.value })}
                            />
                          </label>
                        </div>

                        <div className="admin-inline-options">
                          <label className="admin-check">
                            <input
                              type="checkbox"
                              checked={Boolean(proj.featured)}
                              onChange={(e) => updateProjectField(idx, { featured: e.target.checked })}
                            />
                            <span>Featured project</span>
                          </label>
                          <label className="admin-check">
                            <input
                              type="checkbox"
                              checked={Boolean(proj.isPlaceholder)}
                              onChange={(e) =>
                                updateProjectField(idx, { isPlaceholder: e.target.checked })
                              }
                            />
                            <span>Hide (draft / placeholder)</span>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="admin-actions-row">
                    <button type="button" className="button button-outline" onClick={addProject}>
                      <Plus size={15} aria-hidden="true" /> Add Project
                    </button>
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={busy || !dbConnected}
                      onClick={() =>
                        void saveSections({ projects: draft.projects }, 'Projects saved to MongoDB.')
                      }
                    >
                      <Save size={15} aria-hidden="true" /> Save All Projects
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === 'experience' && (
              <div className="admin-card">
                <div className="admin-card-head">
                  <h2>Experience, Education & Journey ({draft.experience.items.length})</h2>
                  <div className="admin-row-btns">
                    <button type="button" className="button button-outline" onClick={addExperience}>
                      <Plus size={15} aria-hidden="true" /> Add Entry
                    </button>
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={busy || !dbConnected}
                      onClick={() =>
                        void saveSections({ experience: draft.experience }, 'Experience & Journey saved.')
                      }
                    >
                      <Save size={15} aria-hidden="true" /> Save Entries
                    </button>
                  </div>
                </div>

                <div className="admin-items-list">
                  {draft.experience.items.map((item, idx) => (
                    <div key={item.id} className="admin-subcard">
                      <div className="admin-subcard-head">
                        <strong>
                          [{item.type.toUpperCase()}] {item.role}
                        </strong>
                        <button
                          type="button"
                          className="admin-mini-btn admin-mini-btn--danger"
                          onClick={() => removeExperience(idx)}
                        >
                          Remove
                        </button>
                      </div>

                      <div className="admin-grid-3">
                        <label className="admin-field">
                          <span>Type</span>
                          <select
                            value={item.type}
                            onChange={(e) =>
                              updateExperienceField(idx, {
                                type: e.target.value as ExperienceItem['type'],
                              })
                            }
                          >
                            <option value="work">Work / Internship (Scanner & Journey)</option>
                            <option value="education">Education (Journey)</option>
                            <option value="milestone">Milestone (Journey)</option>
                          </select>
                        </label>
                        <label className="admin-field">
                          <span>Period</span>
                          <input
                            type="text"
                            value={item.period}
                            onChange={(e) => updateExperienceField(idx, { period: e.target.value })}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Location</span>
                          <input
                            type="text"
                            value={item.location}
                            onChange={(e) => updateExperienceField(idx, { location: e.target.value })}
                          />
                        </label>
                      </div>

                      <div className="admin-grid-2">
                        <label className="admin-field">
                          <span>Role / Degree</span>
                          <input
                            type="text"
                            value={item.role}
                            onChange={(e) => updateExperienceField(idx, { role: e.target.value })}
                          />
                        </label>
                        <label className="admin-field">
                          <span>Organization / College</span>
                          <input
                            type="text"
                            value={item.organization}
                            onChange={(e) =>
                              updateExperienceField(idx, { organization: e.target.value })
                            }
                          />
                        </label>
                      </div>

                      <label className="admin-field">
                        <span>Summary / Grade</span>
                        <textarea
                          rows={2}
                          value={item.summary}
                          onChange={(e) => updateExperienceField(idx, { summary: e.target.value })}
                        />
                      </label>

                      <label className="admin-field">
                        <span>Responsibilities (one per line)</span>
                        <textarea
                          rows={2}
                          value={item.responsibilities.join('\n')}
                          onChange={(e) =>
                            updateExperienceField(idx, {
                              responsibilities: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                        />
                      </label>

                      <label className="admin-field">
                        <span>Technologies (comma-separated)</span>
                        <input
                          type="text"
                          value={item.technologies.join(', ')}
                          onChange={(e) =>
                            updateExperienceField(idx, {
                              technologies: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          }
                        />
                      </label>
                    </div>
                  ))}
                </div>
                <div className="admin-actions-row">
                  <button type="button" className="button button-outline" onClick={addExperience}>
                    <Plus size={15} aria-hidden="true" /> Add Entry
                  </button>
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={busy || !dbConnected}
                    onClick={() =>
                      void saveSections({ experience: draft.experience }, 'Experience & Journey saved.')
                    }
                  >
                    <Save size={15} aria-hidden="true" /> Save Entries
                  </button>
                </div>
              </div>
            )}

            {tab === 'sections' && (
              <div className="admin-card">
                <div className="admin-card-head">
                  <h2>Section Visibility & Dedicated Page Modes</h2>
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={busy || !dbConnected}
                    onClick={() =>
                      void saveSections(
                        {
                          sectionVisibility: draft.sectionVisibility,
                          comingSoonPages: draft.comingSoonPages,
                        },
                        'Visibility settings saved.',
                      )
                    }
                  >
                    <Save size={15} aria-hidden="true" /> Save Settings
                  </button>
                </div>

                <div className="admin-toggle-grid">
                  {(
                    [
                      ['hero', '01 · Hero Landing Section'],
                      ['about', '02 · About Me (Paper Tear)'],
                      ['skills', '03 · Tech Stack Lanyards'],
                      ['projects', '04 · Projects Dossier'],
                      ['experience', '05 · Experience ID Scanner'],
                      ['journey', '06 · Journey Stack Cards'],
                      ['activity', '07 · GitHub Contribution Skyline'],
                      ['footer', '08 · Fixed Reveal Footer'],
                      ['showWorkflowAndDeployment', 'Tech Stack Extra: Show Workflow & Deployment Tabs on Homepage'],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="admin-toggle-card">
                      <input
                        type="checkbox"
                        checked={
                          key === 'showWorkflowAndDeployment'
                            ? Boolean(draft.sectionVisibility[key])
                            : draft.sectionVisibility[key] !== false
                        }
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            sectionVisibility: {
                              ...draft.sectionVisibility,
                              [key]: e.target.checked,
                            },
                          })
                        }
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>

                <div className="admin-subcard admin-coming-card">
                  <strong>Dedicated Subpages</strong>
                  <div className="admin-inline-options">
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={draft.comingSoonPages.beyondCode !== false}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            comingSoonPages: {
                              ...draft.comingSoonPages,
                              beyondCode: e.target.checked,
                            },
                          })
                        }
                      />
                      <span>Show "Coming Soon" on /beyond-code</span>
                    </label>
                    <label className="admin-check">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.comingSoonPages.projectsPage)}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            comingSoonPages: {
                              ...draft.comingSoonPages,
                              projectsPage: e.target.checked,
                            },
                          })
                        }
                      />
                      <span>Show "Coming Soon" on /projects</span>
                    </label>
                  </div>
                </div>

                <div className="admin-actions-row admin-reset-row">
                  <button
                    type="button"
                    className="button button-primary"
                    disabled={busy || !dbConnected}
                    onClick={() =>
                      void saveSections(
                        {
                          sectionVisibility: draft.sectionVisibility,
                          comingSoonPages: draft.comingSoonPages,
                        },
                        'Visibility settings saved.',
                      )
                    }
                  >
                    <Save size={15} aria-hidden="true" /> Save Settings
                  </button>
                  <button
                    type="button"
                    className="button button-outline"
                    disabled={busy || !dbConnected}
                    onClick={() => void handleReset()}
                  >
                    <RotateCcw size={15} aria-hidden="true" /> Reset MongoDB to Default Data
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
