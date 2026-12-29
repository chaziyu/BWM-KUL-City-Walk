import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtemp, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { createLocalServer } = require('../../scripts/serve-local.js');

describe('lightweight local static server', () => {
  let root, server, url;
  beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), 'bwm-local-'));
    await writeFile(join(root, 'index.html'), '<h1>Heritage walk</h1>');
    await writeFile(join(root, 'site.json'), '{"id":1}');
    server = createLocalServer(root);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    url = `http://127.0.0.1:${server.address().port}`;
  });
  afterEach(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(root, { recursive: true, force: true });
  });
  it('serves HTML and JSON with production security headers', async () => {
    const response = await fetch(url);
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('text/html');
    const headers = await readFile('public/_headers', 'utf8');
    const csp = headers.match(/^\s+Content-Security-Policy:\s*(.+)$/m)?.[1];
    expect(csp).toBeTruthy();
    expect(response.headers.get('content-security-policy')).toBe(csp);
    expect(response.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    expect(response.headers.get('strict-transport-security')).toBeNull();
    expect(response.headers.get('cache-control')).toBe('no-cache');
    expect(await response.text()).toContain('Heritage walk');
    const json = await fetch(url + '/site.json');
    expect(await json.json()).toEqual({ id: 1 });
  });
  it('supports HEAD and rejects missing files, non-GET methods and encoded traversal', async () => {
    const head = await fetch(url, { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(await head.text()).toBe('');
    expect((await fetch(url + '/missing.js')).status).toBe(404);
    expect((await fetch(url, { method: 'POST' })).status).toBe(405);
    expect((await fetch(url + '/%2e%2e%2fpackage.json')).status).toBe(403);
  });
});
