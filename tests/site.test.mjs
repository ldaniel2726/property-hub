import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import homes from '../src/data/db.json' with { type: 'json' };

test('sample listings have valid identifiers and prices', () => {
  assert.equal(new Set(homes.map(home => home.id)).size, homes.length);
  for (const home of homes) {
    assert.ok(Number.isInteger(home.id) && home.id > 0);
    assert.ok(home.price > 0 && home.size > 0);
    assert.ok(['Rent', 'Buy'].includes(home.rentOrBuy));
  }
});

test('static export contains every page, listing and photo', () => {
  for (const path of ['', 'about/', 'contact/', 'properties/', 'search/']) {
    assert.ok(existsSync('dist/' + path + 'index.html'), path);
  }
  for (const home of homes) {
    const page = readFileSync('dist/properties/' + home.id + '/index.html', 'utf8');
    assert.ok(page.includes(home.name));
    assert.ok(existsSync(home.image.replace('/property-hub/', 'dist/')), home.image);
  }
});

test('each home has its own illustration and description', () => {
  for (const key of ['image', 'desc']) {
    assert.equal(new Set(homes.map(home => home[key])).size, homes.length);
  }
});

test('rent is monthly and purchase prices have no monthly suffix', () => {
  const html = readFileSync('dist/properties/index.html', 'utf8');
  assert.ok(html.includes('$3,850 / mo'));
  assert.ok(html.includes('$1,200,000'));
  assert.ok(!html.includes('$1,200,000 / mo'));
});

test('home search submits to the Pages base path without JavaScript', () => {
  const page = readFileSync('dist/index.html', 'utf8');
  assert.match(page, /action="\/property-hub\/search\/"/);
  assert.match(page, /name="mode"/);
  assert.match(page, /name="q"/);
});

test('detail pages include location, bathrooms and all amenities', () => {
  for (const home of homes) {
    const page = readFileSync('dist/properties/' + home.id + '/index.html', 'utf8');
    assert.ok(page.includes(home.location));
    assert.ok(page.includes(home.bathrooms + ' bath'));
    for (const item of home.amenities) assert.ok(page.includes(item));
  }
});

test('inquiry drafts on both routes have no submission targets or named contact fields', () => {
  for (const route of ['contact', 'properties/1']) {
    const page = readFileSync('dist/' + route + '/index.html', 'utf8');
    const form = page.match(/<form id="inquiry".*?<\/form>/s)[0];
    assert.match(form, /Preview message/);
    assert.doesNotMatch(form, / (name|action)=/);
  }
});

test('each share preview links to its own deployed photo and canonical page', () => {
  for (const home of homes) {
    const page = readFileSync('dist/properties/' + home.id + '/index.html', 'utf8');
    assert.ok(page.includes('href="https://ldaniel2726.github.io/property-hub/properties/' + home.id + '/"'));
    assert.ok(page.includes('content="https://ldaniel2726.github.io' + home.image + '"'));
  }
  for (const route of ['search', 'saved']) {
    assert.match(readFileSync('dist/' + route + '/index.html', 'utf8'), /content="noindex"/);
  }
});
