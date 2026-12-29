import { describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { generateIcons, decodeLogo } = require('../../scripts/generate-icons.js');
describe('BWM PWA branding', () => {
  it('generates matching platform sizes and absolute manifest URLs', () => {
    const root = mkdtempSync(join(tmpdir(), 'bwm-icons-'));
    try {
      mkdirSync(join(root, 'images/pwa'), { recursive: true });
      copyFileSync('public/images/pwa/bwm-logo.png', join(root, 'images/pwa/bwm-logo.png'));
      const generated = generateIcons(root);
      const manifest = JSON.parse(readFileSync('manifest.json', 'utf8'));
      for (const icon of manifest.icons) {
        expect(icon.src).toMatch(/^\/images\/pwa\//);
        expect(generated).toContain(icon.src.split('/').at(-1));
        const png = decodeLogo(readFileSync(join(root, icon.src.slice(1))));
        expect(icon.sizes).toBe(png.width + 'x' + png.height);
      }
      expect(manifest.icons.some(icon => icon.purpose === 'maskable')).toBe(true);
      const apple = decodeLogo(readFileSync(join(root, 'images/pwa/bwm-apple-180-v2.png')));
      expect(apple.width).toBe(180);
      const mask = decodeLogo(readFileSync(join(root, 'images/pwa/bwm-maskable-512-v2.png')));
      expect([...mask.pixels.subarray(0, 3)]).toEqual([255, 255, 255]);
    } finally { rmSync(root, { recursive: true, force: true }); }
  });
});
