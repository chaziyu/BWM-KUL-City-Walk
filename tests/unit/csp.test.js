import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import { CARTO_POSITRON_URL } from '../../src/features/map/basemap.js';
const csp = JSON.parse(fs.readFileSync('vercel.json', 'utf8')).headers[0].headers.find(header => header.key === 'Content-Security-Policy').value;
describe('public CSP', () => {
  it('permits configured tiles and rejects injected scripts and frames', () => {
    expect(CARTO_POSITRON_URL).toContain('basemaps.cartocdn.com');
    expect(csp).toContain('https://*.basemaps.cartocdn.com');
    expect(csp).toContain("script-src 'self'");
    expect(csp).toContain("frame-src 'none'");
    expect(csp).not.toContain("'unsafe-eval'");
  });
});
