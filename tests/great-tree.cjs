'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const fs = require('node:fs');

async function run(browser, width, safe) {
  const page = await browser.newPage({ viewport: { width, height: width === 320 ? 640 : 844 },
    hasTouch: width < 720, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', e => { errors.push(e); console.error(e); });
  page.setDefaultTimeout(5000);
  await page.route('**/*', route => {
    const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    if (!/^(assets\/)?[\w-]+\.[a-z0-9]+$/.test(file) || !fs.existsSync(file)) return route.abort();
    return route.fulfill({ path: file });
  });
  await page.addInitScript(safe => {
    if (!localStorage.getItem('yggtree.v1')) localStorage.setItem('yggtree.v1', JSON.stringify({
      safe, scope: 'all', read: [], chooseReadingMode: false,
    }));
  }, safe);
  const el = s => page.locator(s);
  const click = s => el(s).first().click();
  const open = async hash => {
    await page.goto('http://localhost/' + hash);
    await page.waitForSelector(safe ? '.gtWarning' : '.gtMap');
  };
  if (safe) {
    await open('#tree/great/thor');
    assert.equal(await el('.gtWorld').count(), 0);
    await click('.gtWarning [data-return]');
    await page.waitForURL('**/#home');
    await click('#nav a[href="#tree"]');
    await page.waitForSelector('.gtWarning');
    await click('.gtWarning [data-confirm]');
    await page.waitForSelector('.gtWorld');
    assert.equal(await page.evaluate(() => S.safe), 2);
    await page.reload();
    await page.waitForSelector('.gtWarning');
    assert.equal(await el('.gtWorld').count(), 0);
    await page.evaluate(() => { S.read = ['g1']; save(); atlasNav.visit('#person/thor'); });
    await click('.articleMap[href="#tree/great/thor"]');
    await page.waitForSelector('.gtWarning');
    assert.equal(await el('.gtNode').count(), 0);
    await click('.gtWarning [data-return]');
    await page.waitForURL('**/#person/thor');
    assert.equal(await el('.gtNode').count(), 0);
    await click('.articleMap[href="#tree/great/thor"]');
    await click('.gtWarning [data-confirm]');
    await page.waitForSelector('.gtNode.chosen[data-who="thor"]');
    await page.evaluate(() => { setScope('g'); render(); });
    await page.waitForSelector('.gtWarning');
    assert.equal(await el('.gtNode').count(), 0);
    assert.deepEqual(await page.evaluate(() => [S.safe, S.read]), [2, ['g1']]);
  } else {
    await open('#tree/family/thor');
    const chosen = id => page.waitForSelector('.gtNode.chosen[data-who="' + id + '"]');
    const search = async (term, selector) => {
      await el('.gtFind input').fill(term);
      await click('.gtFind ' + selector);
    };
    await chosen('thor');
    await click('.gtMap aside [data-who="odin"]');
    await chosen('odin');
    await page.goBack();
    await chosen('thor');
    await page.goForward();
    await chosen('odin');
    const count = () => el('.gtNode:not(.dim)').count();
    const before = await count();
    await click('[data-expand]');
    assert(await count() > before);
    await search('род Вольсунгов', '[data-branch="volsung"]');
    await chosen('volsung');
    await click('[data-expand]');
    await page.waitForSelector('.gtMap aside [data-who="sigurd"]');
    await search('Тор', '[data-who="thor"]');
    await click('[data-compare]');
    await search('Бор', '[data-who="bor"]');
    await page.waitForSelector('.gtPath');
    assert.equal(await el('.gtPath details').count(), 2);
    assert(await el('.gtPath a[href^="#books/"]').count() >= 2);
    await click('[data-compare]');
    await search('мунганд', '[data-who="jormungandr"]');
    await page.waitForSelector('.gtMap aside [role="status"]');
    await click('.gtLayers summary');
    await click('.gtLegend [value="foes"]');
    await page.waitForSelector('.gtPath');
    await click('.gtLayers summary');
    await click('.gtZoom button:last-child');
    await page.waitForSelector('.gtMini');
    const pose = () => el('.gtWorld').evaluate(x => x.style.transform);
    const saved = await pose();
    await click('#nav a[href="#home"]');
    await page.waitForURL('**/#home');
    await click('#nav a[href="#tree"]');
    await chosen('thor');
    assert.equal(await pose(), saved);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.evaluate(() => atlasNav.visit('#tree/worlds/asgard'));
    await page.waitForSelector('.worldPoint.current');
    await click('.mapControls button:last-child');
    const map = () => el('.mapFrame').evaluate(x => x.snapshot());
    const zoomed = await map();
    assert(zoomed.scale > 2);
    await el('.mapFrame').press('ArrowRight');
    const coords = await map();
    assert.notEqual(coords.x, zoomed.x);
    assert(await el('#worldInfo a[href^="#events/"]').count() > 0);
    await click('#nav a[href="#tree"]');
    await chosen('thor');
    assert.equal(await pose(), saved);
    await click('#nav a[href="#home"]');
    await page.waitForSelector('.worldPoint.current');
    assert.deepEqual(await map(), coords);
    await el('.mapFrame').press('Home');
    assert.equal((await map()).scale, 1);
    await el('.mapFrame').scrollIntoViewIfNeeded();
    await el('.mapFrame').dblclick({ position: { x: 8, y: 8 } });
    assert.equal((await map()).scale, 2);
    await page.evaluate(() => atlasNav.visit('#tree/branches/volsung'));
    await chosen('volsung');
    await page.waitForSelector('.gtMap aside [data-who=sigmund]');
    await click('.gtClose');
    await page.waitForSelector('.gtMap aside', { state: 'hidden' });
    assert.equal(await el('.gtNode.dim').count(), 0);
  }
  assert.deepEqual(errors, []);
  console.log('Tree', width, 'safe', safe, 'OK');
  await page.close();
}

(async () => {
  const browser = await chromium.launch();
  try {
    await run(browser, 390, 2);
    for (const width of [320, 390, 768, 1280]) await run(browser, width, 0);
  } finally { await browser.close(); }
})();
