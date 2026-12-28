import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, Check, Copy, FileText, Mail } from 'lucide-react'
import { gsap, prefersReducedMotion } from '@/lib/gsap'
import { usePortfolio } from '@/context/PortfolioContext'
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons'
import './contact-page.css'

interface ContactPageProps {
  onOpenResume: () => void
  onBackHome: () => void
}

export function ContactPage({ onOpenResume, onBackHome }: ContactPageProps) {
  const { portfolio } = usePortfolio()
  const { profile, socials, contact } = portfolio
  const [copied, setCopied] = useState(false)
  const pageRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!pageRef.current || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.cp-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.55,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      })
    }, pageRef)
    return () => ctx.revert()
  }, [])

  async function handleCopyEmail() {
    if (!profile.email) return
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <div ref={pageRef} className="contact-page">
      <div className="container">
        <div className="cp-top-bar">
          <button type="button" className="cp-back-link cp-reveal" onClick={onBackHome}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="cp-grid">
          <div className="cp-intro">
            <p className="cp-eyebrow cp-reveal">Get in touch · {profile.timezone}</p>
            <h1 className="cp-reveal">
              Contact<span aria-hidden="true">.</span>
            </h1>
            <p className="cp-headline cp-reveal">{contact.headline}</p>
            <p className="cp-desc cp-reveal">{contact.description}</p>

            <div className="cp-actions cp-reveal">
              <button type="button" className="button button-primary" onClick={onOpenResume}>
                <FileText size={16} aria-hidden="true" />
                <span>{profile.resumeUrl ? 'View résumé' : 'View profile summary'}</span>
              </button>
              <a className="button button-outline" href={`mailto:${profile.email}`}>
                <Mail size={16} aria-hidden="true" />
                <span>Send email</span>
              </a>
            </div>
          </div>

          <aside className="cp-sheet cp-reveal" aria-label="Direct contact channels">
            <div className="cp-sheet-head">
              <span>DIRECT CHANNELS</span>
              <span>{profile.availability}</span>
            </div>

            <div className="cp-channel">
              <div className="cp-channel-meta">
                <span className="cp-channel-label">Email</span>
                <a className="cp-channel-value" href={`mailto:${profile.email}`}>
                  {profile.email}
                </a>
              </div>
              <button
                type="button"
                className="cp-copy-btn"
                onClick={handleCopyEmail}
                aria-label="Copy email address"
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <a
              className="cp-channel cp-channel--link"
              href={socials.github.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="cp-channel-meta">
                <span className="cp-channel-label">GitHub</span>
                <span className="cp-channel-value">
                  <GithubIcon width={17} height={17} /> {socials.github.handle}
                </span>
              </div>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>

            <a
              className="cp-channel cp-channel--link"
              href={socials.linkedin.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="cp-channel-meta">
                <span className="cp-channel-label">LinkedIn</span>
                <span className="cp-channel-value">
                  <LinkedinIcon width={17} height={17} /> {socials.linkedin.handle}
                </span>
              </div>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>

            <div className="cp-sheet-foot">
              <span>{profile.role}</span>
              <span>{profile.direction}</span>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
