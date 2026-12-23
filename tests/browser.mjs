import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { resolve, sep } from 'node:path';
import homes from '../src/data/db.json' with { type: 'json' };

const base = process.env.HUB_URL || 'https://hub.test/property-hub/';
let browser;
before(async () => { browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL }); });
after(async () => browser?.close());

async function visit(t, route = '', width = 1280) {
  const page = await browser.newPage({ viewport: { width, height: 830 } });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url());
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  if (!process.env.HUB_URL) {
    await page.route('**/*', request => {
      const url = new URL(request.request().url());
      if (!url.href.startsWith(base)) return request.abort();
      const path = resolve('dist', url.pathname.slice('/property-hub/'.length) + (url.pathname.endsWith('/') ? 'index.html' : ''));
      if (!path.startsWith(resolve('dist') + sep)) return request.abort();
      return request.fulfill({ path });
    });
  }
  await page.goto(base + route);
  return page;
}

test('location and transaction survive navigation, sorting and reload', async t => {
  const page = await visit(t);
  await page.locator('[name=mode]').selectOption('Rent');
  await page.locator('[name=q]').fill('Chicago');
  await page.getByRole('button', { name: 'Search' }).click();
  await page.waitForURL('**/search/?**');
  await page.getByText('1 home', { exact: true }).waitFor();
  await page.locator('#sort').selectOption('price-desc');
  await page.reload();
  await page.getByText('1 home', { exact: true }).waitFor();
  assert.equal(await page.locator('#sort').inputValue(), 'price-desc');
  assert.equal(await page.locator('.listing-item:visible h3').innerText(), 'City Loft');
});

test('phone filters handle cancellation, zero bounds, empty states and amenities', async t => {
  const page = await visit(t, 'properties/', 360);
  await page.click('#menu-button');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#nav-links').isVisible(), false);
  await page.click('#open-filters');
  await page.fill('#min-price', '100');
  await page.fill('#max-price', '10');
  await page.click('#apply-filters');
  assert.ok(await page.locator('dialog').isVisible());
  await page.keyboard.press('Escape');
  await page.click('#open-filters');
  assert.equal(await page.inputValue('#min-price'), '');
  await page.fill('#max-price', '0');
  await page.click('#apply-filters');
  await page.click('#reset-search');
  await page.click('#open-filters');
  await page.getByLabel('Gym', { exact: true }).check();
  await page.click('#apply-filters');
  await page.reload();
  await page.getByText('2 homes', { exact: true }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

test('shortlist persists and the comparison shows only saved homes', async t => {
  const page = await visit(t, 'properties/');
  for (const id of [1, 5]) await page.click('[data-save="' + id + '"]');
  await page.getByRole('link', { name: 'Saved (2)' }).click();
  await page.click('#compare');
  assert.deepEqual(await page.locator('thead a:visible').allTextContents(), ['Sunset Villa', 'Mountain Cabin']);
  await page.keyboard.press('Escape');
  await page.click('[data-save="1"]');
  await page.reload();
  await page.getByText('1 home', { exact: true }).waitFor();
  assert.ok(await page.locator('#compare').isDisabled());
});

test('preview and inquiry draft work without a form submission', async t => {
  const page = await visit(t, 'properties/5/', 375);
  await page.click('#enlarge');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('dialog').isVisible(), false);
  const url = page.url();
  await page.fill('#name', 'Sample Visitor');
  await page.fill('#email', 'guest@example.org');
  await page.fill('#message', 'Can I visit on Friday?');
  await page.click('#preview');
  assert.match(await page.inputValue('#output'), /Mountain Cabin[\s\S]*Friday/);
  assert.equal(page.url(), url);
  await page.fill('#message', 'Changed');
  assert.ok(await page.locator('#draft').isHidden());
});

test('all pages fit a narrow viewport and every local image decodes', async t => {
  const page = await visit(t, '', 320);
  for (const route of ['', 'contact/', 'saved/', 'properties/', 'about/', 'search/', ...homes.map(home => 'properties/' + home.id + '/')]) {
    if (route) await page.goto(base + route);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => {
        image.loading = 'eager';
        return image.decode();
      }));
    });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route);
  }
});
test('map markers filter the list on phones and reset the search', async t => {
  const page = await visit(t, 'properties/', 360);
  await page.click('.areas summary');
  await page.click('[data-area="Texas"]');
  assert.equal(await page.locator('.listing-item:visible').count(), 1);
  assert.match(page.url(), /q=Texas/);
  await page.click('#all-areas');
  assert.equal(await page.locator('.listing-item:visible').count(), homes.length);
});
test('listing gallery wraps across sample images', async t => {
  const page = await visit(t, 'properties/1/', 360);
  await page.click('#enlarge');
  await page.keyboard.press('ArrowLeft');
  assert.match(await page.textContent('#photo-dialog output'), /3 \/ 3/);
  await page.locator('#photo-dialog img').evaluate(image => image.decode());
  await page.click('#next');
  assert.equal(await page.getAttribute('#photo-dialog img','src'), homes[0].image);
});
test('recent listings exclude the current one and can be forgotten', async t => {
  const page = await visit(t, 'properties/1/');
  await page.goto(base + 'properties/2/');
  await page.reload();
  assert.equal(await page.textContent('#recent nav'), homes[0].name);
  await page.click('#forget-homes');
  await page.reload();
  assert.ok(await page.locator('#recent').isHidden());
});
test('listing search links restore filters, sort and text', async t => {
  const page = await visit(t, 'properties/?q=Texas&sort=size&mode=Buy');
  await page.click('#save-search');
  await page.click('#save-search');
  await page.fill('#search-bar', 'California');
  await page.click('#searches a');
  await page.waitForURL(/q=Texas/);
  assert.equal(await page.inputValue('#sort'), 'size');
  assert.match(page.url(), /mode=Buy/);
  await page.click('#searches button');
  await page.reload();
  assert.equal(await page.locator('#searches a').count(), 0);
});
test('listing unit prices sort by unrounded monthly rent per area', async t => {
  const page = await visit(t, 'properties/?mode=Rent');
  await page.selectOption('#sort', 'unit-desc');
  const first = page.locator('.listing-item:visible').first();
  const expected = homes.filter(h => h.rentOrBuy === 'Rent').sort((a,b) => b.price/b.size - a.price/a.size)[0];
  assert.equal(await first.getAttribute('data-id'), String(expected.id));
  assert.match(await first.textContent('p'), /m² \/ mo/);
});
test('printed listing excludes private drafts and navigation', async t => {
  const page = await visit(t, 'properties/1/');
  await page.emulateMedia({ media: 'print' });
  assert.ok(await page.locator('.inquiry').isHidden());
  assert.ok(await page.locator('#print').isHidden());
  assert.ok(await page.locator('h1').isVisible());
  assert.match(await page.textContent('.source'), /github.io\/property-hub\/properties\/1\//);
});
test('mortgage updates on phones and is absent on rentals', async t => {
  const page = await visit(t, 'properties/1/', 360);
  await page.getByLabel('Annual interest').fill('0');
  await page.getByLabel('Term (years)').fill('10');
  assert.equal(await page.textContent('#mortgage output'), '$8,000.00 per month');
  await page.getByLabel('Down payment').fill('1500000');
  assert.doesNotMatch(await page.textContent('#mortgage output'), /per month/);
  await page.goto(base + 'properties/2/');
  assert.equal(await page.locator('#mortgage').count(), 0);
});
test('shared comparison works in a clean browser without changing saved homes', async t => {
  const page = await visit(t, 'saved/#compare=1,2,2,999', 360);
  await page.waitForSelector('#comparison[open]');
  assert.equal(await page.locator('#comparison th[data-home]:visible').count(), 2);
  assert.equal(await page.inputValue('#comparison-url'), base + 'saved/#compare=1,2');
  await page.click('#copy-comparison');
  await page.waitForFunction(() => document.getElementById('copy-result').textContent.length > 0);
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => location.hash === '');
  assert.equal(await page.locator('.listing-item:visible').count(), 0);
  await page.goto(base + 'saved/#compare=1,1,unknown');
  assert.ok(await page.locator('#comparison').isHidden());
});
