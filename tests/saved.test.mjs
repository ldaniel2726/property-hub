import { decodeSaved } from '../src/lib/saved.js';
import test from 'node:test';
import assert from 'node:assert/strict';

test('ignore malformed storage, duplicates and unexpected values', () => {
  assert.deepEqual([...decodeSaved('bad')], []);
  assert.deepEqual([...decodeSaved('{"id":2}')], []);
  assert.deepEqual([...decodeSaved('[2, 2, null, "4", 3]')], [2,3]);
});

import { readFileSync } from 'node:fs';
test('comparison markup only appears on saved homes', () => {
  const saved = readFileSync('dist/saved/index.html', 'utf8');
  assert.match(saved, /id="comparison"/);
  assert.match(saved, /scope="row"/);
  assert.doesNotMatch(readFileSync('dist/properties/index.html', 'utf8'), /id="comparison"/);
});
