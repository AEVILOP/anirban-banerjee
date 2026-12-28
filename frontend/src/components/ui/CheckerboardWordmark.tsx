import { usePortfolio } from '@/context/PortfolioContext'

interface CheckerboardWordmarkProps {
  /** Compact navbar scale vs larger splash scale */
  size?: 'nav' | 'splash'
  className?: string
}

/**
 * Iconic alternating-polarity black & sage-white checkerboard wordmark
 * styled after the classic Cartoon Network block grid, calibrated to Graphite on Sage.
 */
export function CheckerboardWordmark({
  size = 'nav',
  className = '',
}: CheckerboardWordmarkProps) {
  const { portfolio } = usePortfolio()
  const [rawFirst = 'ANIRBAN', ...rest] = portfolio.profile.name.trim().split(/\s+/)
  const topRow = [...(rawFirst.toUpperCase() + '.')]
  const bottomRow = [...(rest.join('') || 'DEV').toUpperCase()]
  const rows = [topRow, bottomRow]

  return (
    <span
      className={`cn-wordmark cn-wordmark--${size} ${className}`.trim()}
      aria-hidden="true"
    >
      {rows.map((letters, rowIdx) => (
        <span className="cn-row" key={rowIdx}>
          {letters.map((char, colIdx) => {
            const isDark = (rowIdx + colIdx) % 2 === 0
            const tilt = ((rowIdx + colIdx) % 2 === 0 ? -1 : 1) * 1.4
            return (
              <span
                key={`${rowIdx}-${colIdx}`}
                className={`cn-tile ${isDark ? 'cn-tile--dark' : 'cn-tile--light'}`}
                style={{
                  '--tile-idx': rowIdx * letters.length + colIdx,
                  '--tile-tilt': `${tilt}deg`,
                } as React.CSSProperties}
              >
                {char}
              </span>
            )
          })}
        </span>
      ))}
    </span>
  )
}
