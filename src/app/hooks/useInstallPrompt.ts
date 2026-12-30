import { useEffect, useState } from 'react';

interface InstallPrompt extends Event { prompt(): Promise<unknown> }

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function useInstallPrompt() {
  const [install, setInstall] = useState<InstallPrompt | null>(null);
  const [standalone, setStandalone] = useState(isStandalone);

  useEffect(() => {
    const handlePrompt = (event: Event) => {
      event.preventDefault();
      setInstall(event as InstallPrompt);
    };
    const media = window.matchMedia('(display-mode: standalone)');
    const handleInstalled = () => {
      setStandalone(true);
      setInstall(null);
    };
    const handleDisplay = () => setStandalone(isStandalone());

    window.addEventListener('beforeinstallprompt', handlePrompt);
    window.addEventListener('appinstalled', handleInstalled);
    media.addEventListener('change', handleDisplay);
    return () => {
      window.removeEventListener('beforeinstallprompt', handlePrompt);
      window.removeEventListener('appinstalled', handleInstalled);
      media.removeEventListener('change', handleDisplay);
    };
  }, []);

  async function installApp() {
    if (!install) return false;
    const prompt = install;
    setInstall(null);
    try {
      await prompt.prompt();
      return true;
    } catch {
      return false;
    }
  }

  return { standalone, canInstall: install !== null, installApp };
}
