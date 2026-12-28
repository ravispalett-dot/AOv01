import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { triggerGuardedChunkReload } from './utils/lazyWithRetry';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    triggerGuardedChunkReload();
  });
}

createRoot(document.getElementById('root')!).render(
  <FirestoreErrorBoundary>
    <App />
  </FirestoreErrorBoundary>
);
