import { decodeSaved } from '../src/lib/saved.js';
import test from 'node:test';
import assert from 'node:assert/strict';

test('ignore malformed storage, duplicates and unexpected values', () => {
  assert.deepEqual([...decodeSaved('bad')], []);
  assert.deepEqual([...decodeSaved('{"id":2}')], []);
  assert.deepEqual([...decodeSaved('[2, 2, null, "4", 3]')], [2,3]);
});
