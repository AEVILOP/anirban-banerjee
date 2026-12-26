import { Download, Printer } from 'lucide-react'
import { PORTFOLIO, type ExperienceItem } from '@/data/portfolio'
import { PortfolioDialog } from '@/components/ui/PortfolioDialog'

export function ResumeModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { profile, socials, experience, projects, skills } = PORTFOLIO
  const experienceItems: ExperienceItem[] = experience.items
  const publishedExperience = experienceItems.filter((item) => !item.isPlaceholder && item.type !== 'milestone')
  const featured = projects.items.find((item) => item.featured && !item.isPlaceholder)
  const contacts = [
    ...(profile.emailIsPlaceholder ? [] : [profile.email]),
    ...Object.values(socials).filter((social) => !social.isPlaceholder).map((social) => social.handle),
  ]

  return (
    <PortfolioDialog open={open} labelId="resume-heading" className="resume-dialog" title="Résumé preview" onClose={onClose}>
      <div className="dialog-content" id="printable-resume">
        <h2 id="resume-heading">{profile.name}</h2>
        <p className="dialog-intro">{profile.role} · Backend Focus · {profile.location}</p>
        {contacts.length > 0 && <p>{contacts.join(' · ')}</p>}
        <section>
          <h3>Profile</h3>
          <p>{profile.heroDescription}</p>
        </section>
        <section>
          <h3>Technical stack</h3>
          <ul className="plain-list">
            {skills.categories.filter((skill) => skill.id !== 'fundamentals').map((skill) => (
              <li key={skill.id}>
                <strong>{skill.title}</strong>{' · '}
                {(skill.items ?? skill.groups?.flatMap((group) => group.items) ?? []).map((item) => item.name).join(', ')}
              </li>
            ))}
          </ul>
        </section>
        {publishedExperience.length > 0 && (
          <section>
            <h3>Experience and education</h3>
            <ul className="plain-list">
              {publishedExperience.map((item) => <li key={item.id}>{item.role} · {item.organization} · {item.period}</li>)}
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
