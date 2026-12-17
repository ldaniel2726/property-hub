import test from 'node:test';
import assert from 'node:assert/strict';
import { matches } from '../src/lib/catalog.js';
import homes from '../src/data/db.json' with { type: 'json' };

const results = (q, filters = {}) => homes.filter(home => matches(home, q, filters));
test('combine words across name, location and type', () => {
  assert.equal(results('  VILLA california ')[0].name, 'Sunset Villa');
  assert.equal(results('house Colorado').length, 0);
});
test('include exact boundaries and respect a zero maximum', () => {
  assert.equal(results('', { 'max-price': '0' }).length, 0);
  assert.equal(results('', { 'min-price': '3850', 'max-price': '3850' }).length, 1);
  assert.equal(results('', { 'min-bedrooms': '5', 'max-size': '400' }).length, 1);
});
test('rentals with a gym and roof deck', () => {
  const filters = { mode: 'Rent', 'has-Gym': '1', 'has-Roof Deck': '1' };
  assert.deepEqual(results('', filters).map(home => home.id), [7]);
  assert.equal(results('', { ...filters, mode: 'Buy' }).length, 0);
});
test('combine home type and bathroom minimum', () => {
  assert.deepEqual(results('', { type: 'Villa', 'min-bathrooms': '4' }).map(home => home.id), [9]);
});

import { restoreFilters, orderedHomes } from '../src/lib/catalog.js';
test('URL filters discard unknown controls and invalid bounds', () => {
  const params = new URLSearchParams('mode=Rent&has-Roof+Deck=1&max-size=-2&min-price=0&unknown=a&type=fake');
  assert.deepEqual(restoreFilters(params, homes), {mode:'Rent','has-Roof Deck':'1','min-price':'0'});
});
test('sort direction and stable ties do not mutate the source', () => {
  assert.equal(orderedHomes(homes, 'size-desc')[0].id, 9);
  assert.equal(orderedHomes(homes, 'price')[0].id, 8);
  assert.equal(homes[0].id, 1);
});

import { recommendations } from '../src/lib/catalog.js';
test('similar listings stay in the same market and exclude the open listing', () => {
  for (const home of homes) {
    const similar = recommendations(homes, home);
    assert.ok(similar.length > 0 && similar.length <= 3);
    assert.ok(similar.every(other => other.id !== home.id && other.rentOrBuy === home.rentOrBuy));
  }
  assert.equal(recommendations(homes, homes[0])[0].name, 'Island Villa');
  assert.deepEqual(recommendations([homes[0]], homes[0]), []);
});
