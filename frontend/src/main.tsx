import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import { PortfolioProvider } from './context/PortfolioContext'
import { App } from './app/App'
import { Startup } from './app/Startup'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PortfolioProvider>
      <App />
      <Startup />
    </PortfolioProvider>
  </StrictMode>,
)
