import { ComingSoonStage } from '@/components/ui/ComingSoonStage'
import { usePortfolio } from '@/context/PortfolioContext'

export function BeyondCodePage() {
  const { portfolio } = usePortfolio()

  if (portfolio.comingSoonPages.beyondCode) {
    return <ComingSoonStage label="Coming Soon" />
  }

  return (
    <section className="section" aria-label="Beyond Code">
      <div className="container" style={{ paddingTop: '4rem', paddingBottom: '4rem' }}>
        <p className="eyebrow">BEYOND CODE</p>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginTop: '0.6rem' }}>
          {portfolio.profile.name}
        </h1>
        <p className="lead" style={{ maxWidth: '42rem', marginTop: '1rem' }}>
          {portfolio.about.paragraphs[0] ?? portfolio.about.exploringNote}
        </p>
      </div>
    </section>
  )
}
