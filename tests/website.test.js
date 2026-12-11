import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const requiredPages = [
  'index.html',
  'about.html',
  'contact.html',
  'login.html',
  'menu.html',
  'order-confirmation.html',
  'receipt.html'
];

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

test('all required website pages exist', async () => {
  for (const page of requiredPages) {
    assert.equal(await exists(page), true, `${page} is missing`);
  }
});

test('every HTML page has basic document structure', async () => {
  const htmlFiles = requiredPages;
  for (const page of htmlFiles) {
    const html = await readFile(path.join(root, page), 'utf8');
    assert.match(html, /<!doctype html>/i, `${page} is missing a doctype`);
    assert.match(html, /<title[^>]*>.*<\/title>/is, `${page} is missing a title`);
    assert.match(html, /<body[\s>]/i, `${page} is missing a body`);
  }
});

test('local image references point to existing files', async () => {
  const imagePattern = /(?:src|href)=["']([^"']+\.(?:jpg|jpeg|png|gif|svg|webp|ico))["']/gi;

  for (const page of requiredPages) {
    const html = await readFile(path.join(root, page), 'utf8');
    for (const match of html.matchAll(imagePattern)) {
      const asset = match[1].split(/[?#]/)[0];
      if (!asset.startsWith('http') && !asset.startsWith('//')) {
        assert.equal(await exists(asset), true, `${page} references missing asset ${asset}`);
      }
    }
  }
});
