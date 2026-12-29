// Optional public site token; never send visitor questions, GPS or progress.
export function enableAnalytics(token: string | undefined = import.meta.env.VITE_CF_WEB_ANALYTICS_TOKEN) {
  if (!import.meta.env.PROD || !token || !/^[a-zA-Z0-9_-]{16,128}$/.test(token) ||
      document.querySelector('script[data-cf-beacon]')) return;
  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.dataset.cfBeacon = JSON.stringify({ token, spa: true });
  document.head.append(script);
}
