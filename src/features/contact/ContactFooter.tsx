import { useState } from 'react'
import { Check, FileText, Mail } from 'lucide-react'
import { PORTFOLIO } from '@/data/portfolio'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import DoodleCrewFooter, {
  type CrewMember,
  type DoodleKind,
  type FooterAction,
  type FooterColumn,
  type FooterLink,
} from '@/components/ui/doodle-crew-footer'
import './contact.css'

const FOOTER_CREW: CrewMember[] = [
  { kind: 'yeti', letter: 0, seat: 'front', offset: -0.3, name: 'Bruno', says: 'Always curious about internals.' },
  { kind: 'bird', letter: 3, seat: 'top', offset: -0.1, name: 'Pip', says: 'Clean REST contracts first.' },
  { kind: 'mushroom', letter: 2, seat: 'front', offset: 0.14, scale: 0.95, name: 'Morel', says: 'MERN + Backend focus.' },
  { kind: 'kid', letter: 4, seat: 'top', offset: 0.02, name: 'Juno', says: 'Check the dossier above!' },
  { kind: 'ghost', letter: 5, seat: 'behind', offset: 0, name: 'Boo', says: 'Working behind the interface.' },
  { kind: 'cat', letter: 6, seat: 'front', offset: 0.42, flip: true, name: 'Patch', says: "Let's build something solid." },
]

const FOOTER_DOODLES: DoodleKind[] = ['flame', 'star', 'bolt', 'sparkle', 'spiral', 'plane']

const WORDMARK_FONT = '"Inter", "Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif'
const SERIF_FONT = '"Playfair Display", Georgia, "Times New Roman", serif'

export function ContactFooter({ onOpenResume }: { onOpenResume: () => void }) {
  const { profile, socials, contact } = PORTFOLIO
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle')

  const hasEmail = Boolean(profile.email)

  async function copyEmail() {
    if (!profile.email) return
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('copied')
      window.setTimeout(() => setCopyStatus('idle'), 2200)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  const socialLinks: FooterLink[] = [
    {
      label: socials.github.label,
      href: socials.github.href,
      external: true,
      icon: <GithubIcon />,
    },
    {
      label: socials.linkedin.label,
      href: socials.linkedin.href,
      external: true,
      icon: <LinkedinIcon />,
    },
    ...(hasEmail
      ? [
          {
            label: profile.emailIsPlaceholder ? 'Email (Placeholder)' : 'Email',
            href: `mailto:${profile.email}`,
            icon: <Mail size={15} />,
          },
        ]
      : []),
  ]

  const columns: FooterColumn[] = [
    {
      title: 'Explore',
      links: PORTFOLIO.nav
        .filter((item) => item.href !== '#contact')
        .map((item) => ({ label: item.label, href: item.href })),
    },
    {
      title: 'Architecture',
      links: [
        { label: 'Node.js & Express', href: '#skills' },
        { label: 'MongoDB & Mongoose', href: '#skills' },
        { label: 'REST APIs & Auth', href: '#skills' },
        { label: 'System Design', href: '#skills' },
      ],
    },
    {
      title: 'Work',
      links: [
        { label: 'Dev AI Blog', href: '#projects' },
        { label: 'Experience Scanner', href: '#experience' },
        { label: 'Journey Timeline', href: '#journey' },
      ],
    },
    {
      title: 'Connect',
      links: socialLinks,
    },
  ]

  const actions: FooterAction[] = [
    ...(hasEmail
      ? [
          {
            label: copyStatus === 'copied' ? 'Email copied' : profile.email,
            variant: 'outline' as const,
            customIcon: copyStatus === 'copied' ? <Check size={16} /> : <Mail size={16} />,
            onClick: copyEmail,
          },
        ]
      : []),
    {
      label: 'View résumé',
      variant: 'solid',
      customIcon: <FileText size={16} />,
      onClick: onOpenResume,
    },
  ]

  return (
    <DoodleCrewFooter
      id="contact"
      tabIndex={-1}
      ariaLabel={`Contact and footer — ${profile.name}`}
      className="portfolio-doodle-footer"
      wordmark="ANIRBAN"
      brand={profile.name}
      blurb={contact.description}
      tagline={contact.headline}
      columns={columns}
      actions={actions}
      socials={socialLinks}
      legal={[]}
      copyright={`${profile.name} · ${profile.timezone}`}
      backToTop
      crew={FOOTER_CREW}
      doodles={FOOTER_DOODLES}
      doodleCount={10}
      palette={{
        background: '#EFF2EC',
        ink: '#171916',
        accent: '#B44332',
      }}
      fontFamily={WORDMARK_FONT}
      serifFamily={SERIF_FONT}
      height="700px"
    />
  )
}
