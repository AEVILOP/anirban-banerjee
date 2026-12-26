interface SectionHeaderProps {
  id: string
  eyebrow: string
  headline: string
  subheadline?: string
}

export function SectionHeader({ id, eyebrow, headline, subheadline }: SectionHeaderProps) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow section-label">{eyebrow}</p>
        <h2 id={id} tabIndex={-1}>{headline}</h2>
      </div>
      {subheadline && <p className="section-description">{subheadline}</p>}
    </div>
  )
}
