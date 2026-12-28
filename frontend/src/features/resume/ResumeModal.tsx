import { Download, Printer } from 'lucide-react'
import { usePortfolio } from '@/context/PortfolioContext'
import { PortfolioDialog } from '@/components/ui/PortfolioDialog'

const CATEGORY_ORDER = [
  'languages',
  'presentation',
  'application',
  'data',
  'workflow',
  'deployment',
] as const

const CATEGORY_LABELS: Record<string, string> = {
  languages: 'Languages',
  presentation: 'Presentation Layer',
  application: 'Application Layer',
  data: 'Data Layer',
  workflow: 'Developer Workflow',
  deployment: 'Deployment & Integrations',
}

export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { portfolio, skills } = usePortfolio()
  const { profile, socials, experience, projects } = portfolio
  const publishedExperience = experience.items.filter((item) => !item.isPlaceholder && item.type !== 'milestone')
  const featured = projects.items.find((item) => item.featured && !item.isPlaceholder)
  const contacts = [
    ...(profile.emailIsPlaceholder ? [] : [profile.email]),
    ...Object.values(socials)
      .filter((social) => !social.isPlaceholder)
      .map((social) => social.handle),
  ]

  const groupedSkills = CATEGORY_ORDER
    .map((cat) => ({
      id: cat,
      title: CATEGORY_LABELS[cat],
      items: skills.filter((s) => s.visible !== false && s.category === cat),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <PortfolioDialog
      open={open}
      labelId="resume-heading"
      className="resume-dialog"
      title={profile.resumeUrl ? 'Résumé preview' : 'Profile summary'}
      onClose={onClose}
    >
      <div className="dialog-content" id="printable-resume">
        <h2 id="resume-heading">{profile.name}</h2>
        <p className="dialog-intro">
          {profile.role} · {profile.direction} · {profile.location}
        </p>
        {contacts.length > 0 && <p>{contacts.join(' · ')}</p>}
        <section>
          <h3>Profile</h3>
          <p>{profile.heroDescription}</p>
        </section>
        {groupedSkills.length > 0 && (
          <section>
            <h3>Technical stack</h3>
            <ul className="plain-list">
              {groupedSkills.map((group) => (
                <li key={group.id}>
                  <strong>{group.title}</strong>
                  {' · '}
                  {group.items
                    .map((item) => (item.status === 'learning' ? item.name + ' (exploring)' : item.name))
                    .join(', ')}
                </li>
              ))}
            </ul>
          </section>
        )}
        {publishedExperience.length > 0 && (
          <section>
            <h3>Education and experience</h3>
            <ul className="plain-list">
              {publishedExperience.map((item) => (
                <li key={item.id}>
                  {[
                    item.role,
                    item.organization,
                    item.period,
                    item.type === 'education' ? item.summary : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </li>
              ))}
            </ul>
          </section>
        )}
        {featured && (
          <section>
            <h3>{featured.title}</h3>
            <p>{featured.tagline}</p>
          </section>
        )}
      </div>
      <div className="dialog-footer">
        {profile.resumeUrl ? (
          <a className="button button-primary" href={profile.resumeUrl} download>
            <Download size={17} aria-hidden="true" /> Download PDF
          </a>
        ) : (
          <button className="button button-primary" type="button" onClick={() => window.print()}>
            <Printer size={17} aria-hidden="true" /> Print / Save PDF
          </button>
        )}
      </div>
    </PortfolioDialog>
  )
}
