import { renderAppShell } from '../ui/app-shell.js';
import { createApp } from './create-app.js';

renderAppShell();
void createApp().catch(error => console.error('Unable to initialize the heritage walk:', error));
