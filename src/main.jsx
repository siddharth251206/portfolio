import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/newsreader'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (
  import.meta.env.PROD &&
  location.hostname === 'siddharth-sheth.vercel.app' &&
  location.pathname === '/'
) {
  window.addEventListener(
    'load',
    async () => {
      try {
        if (sessionStorage.getItem('visited')) return
        const response = await fetch(
          'https://api.counterapi.dev/v1/siddharth251206-portfolio/visits/up',
          {
            referrerPolicy: 'no-referrer',
            signal: AbortSignal.timeout(4000),
          },
        )
        if (response.ok) sessionStorage.setItem('visited', 'true')
      } catch {
        /* Counting a visit is optional. */
      }
    },
    { once: true },
  )
}
