import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { App } from './App';

function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  window.addEventListener('load', () => {
    try {
      void navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignora falha silenciosamente em ambientes dev/sem HTTPS
      });
    } catch {
      // Ignora erro caso serviceWorker esteja bloqueado
    }
  });
}

registerServiceWorker();

const rootElement = document.getElementById('root');

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
