import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  API_BASE,
  buildDefaultSnapshot,
  fetchPortfolioSnapshot,
  PORTFOLIO_SYNC_CHANNEL,
  PORTFOLIO_SYNC_STORAGE_KEY,
  type PortfolioSnapshot,
} from '@/lib/portfolioApi'

interface PortfolioContextValue extends PortfolioSnapshot {
  loading: boolean
  refreshPortfolio: () => Promise<void>
}

const initialSnapshot = buildDefaultSnapshot()

const PortfolioContext = createContext<PortfolioContextValue>({
  ...initialSnapshot,
  loading: false,
  refreshPortfolio: async () => {},
})

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<PortfolioSnapshot>(initialSnapshot)
  const [loading, setLoading] = useState(Boolean(API_BASE))

  const refreshPortfolio = useCallback(async () => {
    if (!API_BASE) return
    try {
      const next = await fetchPortfolioSnapshot()
      setSnapshot(next)
      requestAnimationFrame(() => {
        try {
          ScrollTrigger.refresh()
        } catch {
          // ScrollTrigger not yet registered
        }
      })
    } catch {
      // Backend offline or unreachable — keep working seamlessly with local defaults
      setSnapshot((prev) => ({ ...prev, apiReachable: false, dbConnected: false }))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!API_BASE) return
    void refreshPortfolio()

    let channel: BroadcastChannel | null = null
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        channel = new BroadcastChannel(PORTFOLIO_SYNC_CHANNEL)
        channel.onmessage = () => {
          void refreshPortfolio()
        }
      } catch {
        channel = null
      }
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === PORTFOLIO_SYNC_STORAGE_KEY) {
        void refreshPortfolio()
      }
    }

    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        void refreshPortfolio()
      }
    }

    let eventSource: EventSource | null = null
    if (typeof EventSource !== 'undefined') {
      try {
        eventSource = new EventSource(`${API_BASE}/api/portfolio/stream`)
        eventSource.addEventListener('portfolio-updated', () => {
          void refreshPortfolio()
        })
      } catch {
        eventSource = null
      }
    }

    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', onFocusOrVisible)
    document.addEventListener('visibilitychange', onFocusOrVisible)

    return () => {
      channel?.close()
      eventSource?.close()
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', onFocusOrVisible)
      document.removeEventListener('visibilitychange', onFocusOrVisible)
    }
  }, [refreshPortfolio])

  return (
    <PortfolioContext.Provider
      value={{
        ...snapshot,
        loading,
        refreshPortfolio,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  )
}

export function usePortfolio() {
  return useContext(PortfolioContext)
}
