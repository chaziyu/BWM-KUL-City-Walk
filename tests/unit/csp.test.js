import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { BASEMAP_URL } from '../../src/features/map/basemap';
const csp = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).headers[0].headers.find(header => header.key === 'Content-Security-Policy').value;
describe('public CSP', () => {
  it('permits configured tiles and rejects injected scripts and frames', () => {
    expect(BASEMAP_URL).toContain('tile.openstreetmap.org');
    expect(csp).toContain('https://tile.openstreetmap.org');
    expect(csp).toContain('https://tiles.openfreemap.org');
    expect(csp).toContain("worker-src 'self' blob:");
    const cloudflare = fs.readFileSync('public/_headers', 'utf8');
    expect(cloudflare).toContain(`Content-Security-Policy: ${csp}`);
    expect(cloudflare).toContain('Cache-Control: public, max-age=31536000, immutable');
    expect(cloudflare).toContain('/sw.js\n  Cache-Control: no-cache');
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain('frame-src https://challenges.cloudflare.com;');
    expect(csp).toContain('https://static.cloudflareinsights.com');
    expect(csp).not.toContain("'unsafe-inline'; img-src *");
    expect(csp).not.toContain("'unsafe-eval'");
  });
});
