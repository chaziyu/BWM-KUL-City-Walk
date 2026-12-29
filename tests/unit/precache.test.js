import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { generatePrecache } = require('../../scripts/generate-precache.js');

describe('build-generated PWA precache', () => {
  it('includes the full hashed shell and changes the version when content changes', () => {
    const root = mkdtempSync(join(tmpdir(), 'bwm-precache-'));
    try {
      mkdirSync(join(root, 'assets'));
      mkdirSync(join(root, 'images/sites'), { recursive: true });
      const template = readFileSync('public/sw.js', 'utf8');
      writeFileSync(join(root, 'sw.js'), template);
      writeFileSync(join(root, 'index.html'), '<html></html>');
      writeFileSync(join(root, 'assets/app.js'), 'app');
      writeFileSync(join(root, 'assets/sites.json'), '[]');
      writeFileSync(join(root, 'assets/app.js.map'), '{}');
      writeFileSync(join(root, 'images/sites/site.jpg'), 'image');
      const first = generatePrecache(root);
      expect(first.assets).toEqual(['assets/app.js', 'assets/sites.json', 'index.html']);
      const worker = readFileSync(join(root, 'sw.js'), 'utf8');
      expect(worker).toContain(first.version);
      expect(worker).toContain('/assets/sites.json');
      expect(worker).toContain('["/assets/app.js","/assets/sites.json","/"]');
      expect(worker).not.toContain('"/index.html"]');
      expect(worker).not.toContain('__PRECACHE_');
      writeFileSync(join(root, 'sw.js'), template);
      writeFileSync(join(root, 'assets/sites.json'), '[1]');
      expect(generatePrecache(root).version).not.toBe(first.version);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});
