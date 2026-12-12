import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Font disimpan lokal (di-bundle Vite dari @fontsource), tanpa Google Fonts.
import '@fontsource/fredoka/latin-500.css'
import '@fontsource/fredoka/latin-600.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-600.css'
import '@fontsource/nunito/latin-700.css'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
