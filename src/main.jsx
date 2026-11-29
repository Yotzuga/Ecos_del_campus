import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/inter'
import './index.css'
import { EcosProvider } from './store'
import App from './App'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <EcosProvider>
        <App />
      </EcosProvider>
    </HashRouter>
  </StrictMode>,
)
