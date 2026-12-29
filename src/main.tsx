import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { LanguageProvider } from './services/language';
import { enableAnalytics } from './services/analytics';
import './styles/main.css';
import { registerServiceWorker } from './services/pwa';

const root = document.getElementById('app');
if (!root) throw new Error('Application root is missing.');
createRoot(root).render(<StrictMode><LanguageProvider><App /></LanguageProvider></StrictMode>);
void registerServiceWorker();

enableAnalytics();
