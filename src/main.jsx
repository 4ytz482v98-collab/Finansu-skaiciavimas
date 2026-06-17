import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

// Recharts measures container width on mount via ResponsiveContainer.
// If webfonts finish loading after that initial measurement, text reflow
// can leave charts measured against a stale width. Force a re-measure
// once fonts are ready.
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    window.dispatchEvent(new Event('resize'));
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
