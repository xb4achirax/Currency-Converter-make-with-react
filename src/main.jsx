import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CurrenciesProvider } from './contexts/CurrenciesContext.jsx';
import './css/index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
      <CurrenciesProvider>
        <App />
      </CurrenciesProvider>
  </StrictMode>,
)
