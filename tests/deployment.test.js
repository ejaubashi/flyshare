import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';

for (const route of ['', 'fs45/', 'fs45/transform/', 'universe/', 'fleet/fs45/', 'fleet/asterion/', 'fleet/spectre/']) {
  test(`Pages serves compiled assets from main: /flyshare/${route}`, async () => {
    const html = await readFile(`${route}index.html`, 'utf8');
    // Serving the development index from main used to load JSX directly and
    // leave an empty React root. The published entry must use compiled JS.
    const module = html.match(/<script[^>]+type="module"[^>]+src="([^"]+)"/);
    assert.ok(module, 'Published page has a JavaScript entry');
    assert.match(module[1], /^\/flyshare\/assets\/.+\.js$/);
    const resources = [...html.matchAll(/(?:src|href)="(\/flyshare\/assets\/[^"]+)"/g)];
    assert.ok(resources.length >= 2, 'Both JavaScript and CSS are published');
    for (const [, url] of resources) await access(url.replace('/flyshare/', ''));
    assert.ok(!html.includes('/src/main.jsx'), 'Development JSX is not served by Pages');
    assert.match(html, /Loading your universe/, 'Startup state is visible before React loads');
  });
}
