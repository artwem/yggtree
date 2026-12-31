'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const { chromium } = require('playwright');

// Test the current working tree independently of the release service worker.
const worker = require('../scripts/episode-art-offline.cjs')();
const server = http.createServer((req, res) => {
  const file = req.url.split('?')[0].slice(1) || 'index.html';
  const type = file.split('.').pop();
  if (!/^(assets\/)?[a-z0-9-]+\.(js|css|html|webp|woff2|svg|webmanifest|png)$/.test(file) || !fs.existsSync(file)) {
    res.writeHead(404);
    return res.end();
  }
  res.setHeader('content-type', { js:'text/javascript', css:'text/css', html:'text/html',
    svg:'image/svg+xml', woff2:'font/woff2', webmanifest:'application/manifest+json' }[type] || 'image/' + type);
  if (file === 'sw.js') return res.end(worker);
  fs.createReadStream(file).pipe(res);
});

async function run(browser) {
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  const p = await browser.newPage({ viewport:{width:320,height:640} });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(6000);
  const el = s => p.locator(s);
  const fits = async () => assert(await p.evaluate(() =>
    document.documentElement.scrollWidth <= innerWidth && (!$('#sheet') || $('#sheet').scrollWidth <= $('#sheet').clientWidth)
  ), p.url());
  await p.goto(url);
  await el('.atlasTiles').waitFor();
  assert.equal(await el('.atlasTiles a').count(), 6);
  assert.equal(await el('.atlasTiles').evaluate(n => getComputedStyle(n).gridTemplateColumns.split(' ').length), 2);
  assert.equal(await el('.feature, .dailyFact, #landing [href^="#events/"]').count(), 0);
  assert.match(await el('#landing').innerText(), /Знакомство/);
  await fits();
  assert.deepEqual(await p.evaluate(() => DATA.filter(e =>
    Object.values(atlasSections).filter(s => s.kinds.includes(e.kind)).length !== Number(e.kind !== 'События') ||
    !ranked(e.name).some(([x,r]) => x === e && !r)
  ).map(e => e.id)), []);

  await p.waitForFunction(() => navigator.serviceWorker.controller, null, {timeout:20000});
  await p.context().setOffline(true);
  await p.reload();
  await el('#query').click();
  const input = el('#sheet input[type=search]');
  const first = el('#sheet .entry').first();
  assert.equal(await el('#sheet [data-clue]').count(), 6);
  for (const [q, id] of [['страж моста','heimdall'], ['Хеймдаль','heimdall'], ['Тир','tyr'],
    ['Рагнарёк','ragnarok'], ['Фимбульветр','fimbulwinter'], ['Вали','vali']]) {
    await input.fill(q);
    assert.equal(await first.getAttribute('href'), '#person/' + id, q);
  }
  const exact = el('#sheet .searchGroup').first().locator('.entry');
  assert.equal(await exact.count(), 2);
  assert.notEqual(await exact.nth(0).innerText(), await exact.nth(1).innerText());
  await fits();
  await input.fill('Тор');
  await el('#sheet .searchGroup').filter({ hasText:'Факты' }).waitFor();
  await el('#sheet .searchGroup').filter({ hasText:'Связанные записи' }).waitFor();
  const scope = el('#sheet select');
  await scope.selectOption('s');
  await p.waitForFunction(() => S.scope === 's');
  assert.equal(await input.inputValue(), 'Тор');
  assert.equal(await el('#sheet [href^="#books/g"]').count(), 0);
  await scope.selectOption('all');
  await p.waitForFunction(() => S.scope === 'all');
  await p.context().setOffline(false);
  await first.click();
  await p.waitForURL('**/#person/thor');
  await p.goBack();
  await first.waitFor();
  assert.equal(await input.inputValue(), 'Тор');
  await input.fill('');
  await el('#sheet [data-clue]').filter({hasText:/^Тор$/}).waitFor();
  await p.keyboard.press('Escape');
  await el('#sheet').waitFor({state:'detached'});
  assert.match(await el('#landing').innerText(), /Недавние/);
  await el('#openAtlas').click();
  await el('a.feature').click();
  await p.waitForURL(/#events\//);
  await p.goBack();
  await el('.atlasTiles [href="#people/characters"]').click();
  await el('[data-kind="Боги"]').click();
  await el('#query').fill('страж моста');
  assert.equal(await el('#results .entry').count(), 1);
  await el('[data-view]').click();
  assert.equal(await el('#results').getAttribute('data-layout'), 'list');
  await p.reload();
  await el('[data-view]').waitFor();
  assert.equal(await el('#results').getAttribute('data-layout'), 'list');
  await el('[data-view]').click();
  await el('#results .entry .print').first().click();
  await p.waitForURL('**/#person/heimdall');
  await p.goBack();
  await el('#query').waitFor();
  assert.equal(await el('#query').inputValue(), 'страж моста');
  assert.equal(await el('[data-kind="Боги"]').getAttribute('aria-pressed'), 'true');
  await el('#query').fill('');
  for (const width of [320,390,768,1280]) {
    await p.setViewportSize({width,height:844});
    await fits();
  }
  await p.goto(url + '#people/worlds');
  await el('[href="#tree/worlds"]').first().waitFor();
  await p.evaluate(() => { setScope('g'); return render(); });
  await p.goto(url + '#gallery/creatures');
  await el('[data-reset-source]').click();
  assert.equal(await p.evaluate(() => S.scope), 'all');
  await el('.atlasGrid [data-plate]').first().click();
  await el('#viewer[open]').waitFor();
  await el('#viewer [data-prev]').click();
  assert(await p.evaluate(() => nameOf(atlasItems('creatures').at(-1)) === $('#pictureTitle').textContent));
  await el('#viewer [data-next]').click();
  assert(await p.evaluate(() => nameOf(atlasItems('creatures')[0]) === $('#pictureTitle').textContent));
  await p.keyboard.press('Escape');
  await el('#viewer[open]').waitFor({state:'detached'});
  const files = fs.readdirSync('.').filter(f => f.endsWith('.epub'));
  if (files.length === 2) {
    for (const id of ['s','g']) {
      await p.goto(url + '#books/' + id);
      await el('.bk-import input').setInputFiles(files.find(f => (/Svetlanov/i.test(f) ? 's' : 'g') === id));
      await el('.bk-notice').filter({hasText:'Книга подключена'}).waitFor({timeout:20000});
    }
    await p.keyboard.press('/');
    await input.fill('Мьёлльнир');
    const excerpts = el('#sheet details').filter({hasText:'Фрагменты EPUB'});
    const phrase = await excerpts.locator('.bk-link').first().evaluate(a => {
      const copy = a.cloneNode(true);
      copy.querySelector('small')?.remove();
      return copy.textContent.match(/[а-яё]+(?:\s+[а-яё]+){2}/i)?.[0];
    });
    assert(phrase);
    await input.fill(phrase);
    await excerpts.locator('.bk-link').first().click();
    await el('.bk-focus').waitFor();
    console.log('EPUB phrase OK');
  } else console.log('Skipped EPUB phrase (local files missing)');
  await p.goto(url + '#home');
  await p.evaluate(() => { S.read = []; setProtection(2); return render(); });
  assert.equal(await el('.feature, .portraits a').count(), 0);
  await el('#query').click();
  assert.equal(await el('#sheet [data-clue]').count(), 0);
  await input.fill('Вали');
  assert.equal(await el('#sheet .entry').count(), 0);
  await p.evaluate(() => { S.read = ['g47']; return render(); });
  await exact.nth(1).waitFor();
  assert.notEqual(await exact.nth(0).innerText(), await exact.nth(1).innerText());
  await p.evaluate(() => { setScope('s'); return render(); });
  assert.equal(await el('#sheet .entry, #sheet .bk-link').count(), 0);
  assert.deepEqual(errors, []);
  console.log('Atlas, catalog, search, gallery OK');
}
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch();
  try { await run(browser); } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; }).finally(() => server.close());
