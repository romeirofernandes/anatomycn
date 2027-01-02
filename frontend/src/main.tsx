import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import '@fontsource-variable/mona-sans/wdth.css'
/* the kit stylesheet, as a module so it dedupes with the figure's own import */
import '@/components/anatomy/iso.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    {/* a landing page's preview frame is this same app, and would count every visit twice */}
    {window.self === window.top ? <Analytics /> : null}
  </StrictMode>,
)
