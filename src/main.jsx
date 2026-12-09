import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/peace-sans'
import '@fontsource/open-sauce-sans/400.css'
import '@fontsource/open-sauce-sans/500.css'
import './styles/tokens.css'
import './styles/global.css'
import './styles/page.css'
import App from './app/App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
