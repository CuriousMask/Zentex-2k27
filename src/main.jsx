import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import zentexLogo from './assets/images/zentex-logo.webp.png'
import './styles/index.css'
import App from './App.jsx'

const faviconEl = document.querySelector("link[rel='icon']")
if (faviconEl) {
  faviconEl.href = zentexLogo
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
