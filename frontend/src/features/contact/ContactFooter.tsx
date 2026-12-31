import { useEffect, useRef, useState } from 'react'
import { Check, FileText, Mail } from 'lucide-react'
import { scrollToTarget } from '@/lib/smoothScroll'
import { usePortfolio } from '@/context/PortfolioContext'
import { PORTFOLIO } from '@/data/portfolio'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import { CheckerboardWordmark } from '@/components/ui/CheckerboardWordmark'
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
  { kind: 'mushroom', letter: 2, seat: 'front', offset: 0.14, scale: 0.95, name: 'Morel', says: 'MERN and AI integration.' },
  { kind: 'kid', letter: 4, seat: 'top', offset: 0.02, name: 'Juno', says: 'Check the dossier above!' },
  { kind: 'ghost', letter: 5, seat: 'behind', offset: 0, name: 'Boo', says: 'Working behind the interface.' },
  { kind: 'cat', letter: 6, seat: 'front', offset: 0.42, flip: true, name: 'Patch', says: "Let's build something solid." },
]

const FOOTER_DOODLES: DoodleKind[] = ['flame', 'star', 'bolt', 'sparkle', 'spiral', 'plane']

const WORDMARK_FONT = '"Inter", "Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif'
const SERIF_FONT = '"Playfair Display", Georgia, "Times New Roman", serif'

function sectionAnchor(href: string): FooterLink['onClick'] {
  return (event?: React.MouseEvent) => {
    if (event && (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) return
    event?.preventDefault()
    scrollToTarget(href, { offset: -58 })
  }
}

export function ContactFooter({ onOpenResume }: { onOpenResume: () => void }) {
  const { portfolio } = usePortfolio()
  const { profile, socials, contact } = portfolio
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle')
  const [footerHeight, setFooterHeight] = useState(640)
  const [fixedMode, setFixedMode] = useState(true)

  const footerBoxRef = useRef<HTMLDivElement>(null)
  const spacerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = footerBoxRef.current
    if (!box) return

    const syncMetrics = () => {
      const h = Math.round(box.getBoundingClientRect().height)
      if (h > 0) {
        setFooterHeight(h)
        const navReserve = window.innerWidth <= 900 ? 64 : 72
        setFixedMode(h <= window.innerHeight - navReserve)
      }
    }

    syncMetrics()
    const ro = new ResizeObserver(syncMetrics)
    ro.observe(box)
    window.addEventListener('resize', syncMetrics)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', syncMetrics)
    }
  }, [])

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
        .map((item) => ({
          label: item.label,
          href: item.href,
          onClick: sectionAnchor(item.href),
        })),
    },
    {
      title: 'Tech stack',
      links: [
        { label: 'Node.js & Express', href: '#skills', onClick: sectionAnchor('#skills') },
        { label: 'React', href: '#skills', onClick: sectionAnchor('#skills') },
        { label: 'MongoDB', href: '#skills', onClick: sectionAnchor('#skills') },
      ],
    },
    {
      title: 'Work',
      links: [
        { label: 'DevBlog.AI', href: '#projects', onClick: sectionAnchor('#projects') },
        { label: 'Journey Timeline', href: '#journey', onClick: sectionAnchor('#journey') },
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
      label: profile.resumeUrl ? 'View résumé' : 'View profile summary',
      variant: 'solid',
      customIcon: <FileText size={16} />,
      onClick: onOpenResume,
    },
  ]

  return (
    <>
      {fixedMode && (
        <div
          id="contact"
          ref={spacerRef}
          className="footer-reveal-spacer"
          style={{ height: footerHeight }}
          tabIndex={-1}
          aria-hidden="true"
        />
      )}

      <div
        ref={footerBoxRef}
        className={fixedMode ? 'footer-reveal-fixed' : 'footer-reveal-static'}
      >
        <DoodleCrewFooter
          id={fixedMode ? undefined : 'contact'}
          observeRef={fixedMode ? spacerRef : undefined}
          tabIndex={-1}
          ariaLabel={`Contact and footer — ${profile.name}`}
          className="portfolio-doodle-footer"
          wordmark="ANIRBAN"
          brandMark={
            <a href="/" aria-label={`${profile.name} — Home`}>
              <CheckerboardWordmark size="nav" />
            </a>
          }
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
          height="clamp(460px, 66svh, 640px)"
        />
      </div>
    </>
  )
}
