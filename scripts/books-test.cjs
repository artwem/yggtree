const fs = require('node:fs'),
  { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.route('http://localhost:8237/', (r) =>
      r.fulfill({ contentType: 'text/html', body: '<main></main>' }),
    );
    await page.goto('http://localhost:8237/');
    await page.addScriptTag({ path: 'books-data.js' });
    await page.addScriptTag({ path: 'books.js' });
    await page.evaluate(() => {
      Object.assign(window, {
        esc: (x) => x,
        save: () => {},
        entities: () => [],
        S: { read: [], scope: 'all', safe: 0 },
      });
      return renderBooks(document.querySelector('main'));
    });
    await page
      .locator('[type=file]')
      .setInputFiles(fs.readdirSync('.').filter((path) => path.endsWith('.epub')));
    await page.locator('[role=status]').first().filter({ hasText: 'Светланов' }).waitFor({ timeout: 8000 });
    console.log(await page.locator('[role=status]').first().textContent());
    const d = await page.evaluate(async () => {
      const db = await new Promise(
        (r) => (indexedDB.open('yggtree-library').onsuccess = (e) => r(e.target.result)),
      );
      return new Promise(
        (r) =>
          (db.transaction('books').objectStore('books').getAll().onsuccess = (e) =>
            r(Object.assign({}, ...e.target.result))),
      );
    });
    const expected = JSON.parse(fs.readFileSync('work/chapters.json', 'utf8'));
    console.log('Chapters:', Object.keys(d).length);
    const mismatch = Object.keys(expected).filter(
      (k) => JSON.stringify(d[k]) !== JSON.stringify(expected[k]),
    );
    assert.deepEqual(mismatch, []);
    await page.fill('input[type=search]', 'Мьёлльнир');
    assert((await page.locator('.bk-link').count()) > 0);
    await page.evaluate(() => renderBooks(document.querySelector('main'), 'g12', 143));
    assert((await page.locator('.bk-focus').textContent()).includes('рукоятка'));
    await page.locator('[data-book-action^="mark:"]').click();
    assert.deepEqual(await page.evaluate(() => S.bookmarks), ['g12:143']);
    await page.evaluate(() => {
      S.safe = 2;
      return renderBooks(document.querySelector('main'), 'g12', 143);
    });
    assert.equal(await page.locator('.bk-focus,.bk-summary').count(), 0);
    await page.locator('[data-book-action="read:g12"]').click();
    assert.equal(await page.locator('.bk-focus').count(), 1);
    await page.evaluate(() => renderBooks(document.querySelector('main')));
    await page.fill('input[type=search]', '');
    assert.equal(await page.locator('.bk-tick[aria-pressed=true]').count(), 1);
    await page.locator('[data-book-action="remove:g"]').click();
    await page.locator('[data-book-action="remove:g"]').waitFor({ state: 'detached' });
    assert.equal(await page.locator('[data-book-action="remove:s"]').count(), 1);
    console.log('All passages, search, bookmarks, spoiler controls and removal verified.');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
