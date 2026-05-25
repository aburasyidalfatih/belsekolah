import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { Toaster } from 'sonner'
import './index.css'

// Global Error Handler for debugging blank screens
window.onerror = function (message, source, lineno, colno, error) {
  const errorDiv = document.createElement('div');
  errorDiv.style.position = 'fixed';
  errorDiv.style.top = '0';
  errorDiv.style.left = '0';
  errorDiv.style.width = '100%';
  errorDiv.style.backgroundColor = 'red';
  errorDiv.style.color = 'white';
  errorDiv.style.padding = '20px';
  errorDiv.style.zIndex = '9999';
  errorDiv.innerHTML = `
    <h3>Application Error</h3>
    <p>${message}</p>
    <p>Source: ${source}:${lineno}:${colno}</p>
    <pre>${error?.stack || ''}</pre>
  `;
  document.body.appendChild(errorDiv);
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
      <Toaster position="bottom-right" richColors theme="system" />
    </ErrorBoundary>
  </React.StrictMode>,
)

// Use contextBridge safely
if (window.electronAPI) {
  window.electronAPI.onMainProcessMessage((message) => {
    console.log(message)
  })
}
