'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { chromium } = require('playwright');
const source = fs.readFileSync('profile.js', 'utf8');
const api = vm.runInThisContext('(() => {' + source + '\nreturn profile; })()');

function legacy(safe) {
  return {
    safe, theme: 'dark', scope: 'all', layout: 'cards',
    read: ['g16', 's8'], positions: { g: ['g16', 42], s: ['s8', 2] },
    recent: ['fenrir', 'odin'], trail: ['events/binding', 'person/fenrir', 'books/g16/42'],
    stars: ['fenrir', 'odin'], factStars: ['g16-0'], bookmarks: ['g16:42', 's8:2'],
    sceneStars: ['g16', 'art-gylfi'], eventStars: ['binding', 'gylfi'],
    study: {
      cards: { 'q.g16.0': { tries: 2, hits: 1, stage: 1, due: 21234, history: [[21232, 0, true], [21233, 2, false]] } },
      daily: { day: 21233, keys: ['q.g16.0'] }, confusion: { 'odin|thor': 1 }, days: { 21233: 1 },
    },
  };
}
const restore = data => api.restore({ yggtree: 1, data });
for (const safe of [0, 1, 2]) {
  const data = legacy(safe);
  const state = api.migrate(data);
  assert.deepEqual(state, restore(data));
  assert.deepEqual(state, restore(state));
  assert.equal(state.safe, safe ? 2 : 0);
  assert.equal(!!state.protectionNotice, safe === 1);
  assert.equal(state.chooseReadingMode, false);
  assert.equal(state.layout, 'gallery');
  assert.deepEqual(state.study, legacy(safe).study);
  assert.deepEqual(state.positions, data.positions);
  assert.deepEqual(api.visits(state).map(x => x.route), data.trail);
  assert(api.visits(state).every(x => x.at === null));
  assert(api.saved(state).every(x => x.at === null));
  assert.deepEqual(api.saved(state).map(x => x.id), api.favorites.flatMap(k => data[k]));
  api.visit(state, 'books/g16', 123);
  api.visit(state, 'books/g16/43', 124);
  api.visit(state, 'person/odin', 125);
  assert.equal(state.recent[0], 'odin');
  assert.deepEqual(state.trail, ['person/odin', 'books/g16/43', 'events/binding', 'person/fenrir']);
  assert.deepEqual(state.visitedAt, { 'person/odin': 125, 'books/g16/43': 124 });
  for (const [i, k] of api.favorites.entries()) {
    const id = state[k][0];
    assert.equal(api.toggleFavorite(state, k, id), false);
    assert.equal(api.toggleFavorite(state, k, id, 100 + i), true);
  }
  assert.deepEqual(api.saved(state).slice(0, 5).map(x => x.at), [104, 103, 102, 101, 100]);
  assert.deepEqual(restore(restore(state)), state);
}
const old = legacy(0);
delete old.trail;
delete old.sceneStars;
assert.deepEqual(restore(old).trail, ['person/fenrir', 'person/odin']);
assert.deepEqual(restore(old).sceneStars, []);
for (const bad of [{ safe: '1' }, { scope: 'x' }, { trail: ['person/<bad>'] }, { bookmarks: [1] },
  { positions: { s: ['g16', 1] } }, { study: { cards: { key: {} } } }, { study: { daily: { keys: 1 } } },
  { savedAt: { a: -1 } }, { read: [null] }, { layout: [] }])
  assert.throws(() => restore({ ...legacy(0), ...bad }));
assert.throws(() => api.restore({ yggtree: 2, data: legacy(2) }));
assert.equal(api.migrate().chooseReadingMode, true);
assert.equal(api.migrate().safe, 0);
assert.deepEqual(restore(api.migrate()), api.migrate());
console.log('Profile migration, import validation, timestamps and legacy order passed.');

async function verifyBrowser(browser) {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const base = 'http://127.0.0.1:8123/';
  await page.route(base + '**', r => {
    const file = new URL(r.request().url()).pathname.slice(1) || 'index.html';
    if (!/^(assets\/)?[\w.-]+$/.test(file) || !fs.existsSync(file)) return r.fulfill({ status: 404 });
    return r.fulfill({ path: file });
  });
  await page.goto(base);
  assert.deepEqual(await page.evaluate(() => [S.chooseReadingMode, S.safe, S.scope]), [true, 0, 'all']);
  assert.equal(await page.locator('#root .scene, #root .dailyFact').count(), 0);

  await page.evaluate(async () => {
    const cache = await caches.open('profile-test');
    await cache.put('/original', new Response('art'));
    await new Promise((resolve, reject) => {
      const req = indexedDB.open('yggtree-library', 1);
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('books', 'readwrite');
        for (const [book, chapter] of [['g', 'g16'], ['s', 's8']])
          tx.objectStore('books').put({ [chapter]: ['PRIVATE-' + book] }, BOOK_EDITIONS[book].hash);
        tx.oncomplete = resolve;
        tx.onabort = reject;
        db.close();
      };
    });
  });
  for (const safe of [0, 2, 1]) {
    await page.evaluate(data => localStorage.setItem('yggtree.v1', JSON.stringify(data)), legacy(safe));
    await page.goto(base + '#settings');
    await page.reload();
    assert.equal(await page.evaluate(() => S.safe), safe ? 2 : 0);
    assert.equal(await page.locator('#protectionNotice').count(), Number(safe === 1));
    await page.reload();
    assert.equal(await page.locator('#protectionNotice').count(), 0);
    assert.deepEqual(await page.evaluate(() => S.study), legacy(safe).study);
  }
  const file = data => ({ name: 'profile.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ yggtree: 1, data })) });
  const stored = () => page.evaluate(() => localStorage.getItem('yggtree.v1'));
  const original = await stored();
  await page.locator('#restore').setInputFiles(file({ ...legacy(0), study: [] }));
  await page.locator('#restoreError').filter({ hasText: 'копи' }).waitFor();
  assert.equal(await stored(), original);
  for (let i = 0; i < 2; i++) {
    page.once('dialog', d => d.accept());
    await Promise.all([page.waitForEvent('load'), page.locator('#restore').setInputFiles(file(legacy(1)))]);
    await page.locator('#protectionNotice').waitFor();
    assert.equal(await stored(), original);
    assert.deepEqual(await page.evaluate(async () => [
      (await searchBooks('PRIVATE-')).length,
      await (await caches.match('/original')).text(),
    ]), [2, 'art']);
  }
  const download = page.waitForEvent('download');
  await page.locator('#dump').click();
  const exported = fs.readFileSync(await (await download).path(), 'utf8');
  assert(!exported.includes('PRIVATE-'));
  assert.deepEqual(restore(JSON.parse(exported).data), JSON.parse(original));

  await page.evaluate(() => {
    window.setItemBeforeQuota = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); };
  });
  page.once('dialog', d => d.accept());
  await page.locator('#restore').setInputFiles(file(legacy(0)));
  await page.locator('#restoreError').filter({ hasText: 'свободное место' }).waitFor();
  assert.equal(await stored(), original);
  await page.evaluate(() => { Storage.prototype.setItem = window.setItemBeforeQuota; });
  const checks = await page.evaluate(async () => {
    const problems = [];
    for (const scope of ['all', 's', 'g']) {
      setScope(scope);
      for (const read of [[], ['g16'], ['s8'], ['g16', 's8']]) {
        S.read = read;
        const allowed = id => read.includes(id) && (scope === 'all' || scope === id[0]);
        if (read.some(allowed) && !trainingCount()) problems.push('no questions');
        if (entities().some(e => !refs(e).some(r => allowed(r.id)))) problems.push('entities');
        if (allFacts().some(f => !allowed(f.c.id))) problems.push('facts');
        if (allowedClues().some(([, , [id]]) => !allowed(id))) problems.push('clues');
        if ((await searchBooks('PRIVATE-')).length !== read.filter(allowed).length) problems.push('books');
        if ((await searchBooks(chap.s47.title)).length) problems.push('future chapter');
        for (const e of availableEvents()) {
          if (e.versions.some(v => !allowed(v.chapter))) problems.push('versions');
          for (const point of [...e.marks, ...e.details])
            if ((point.id && !eligible(db[point.id])) || point.notes.some(([id]) => !allowed(id))) problems.push('marks');
        }
        if (!read.some(allowed) && (historyEntries().length || favoriteEntries().length ||
          availableEvents().length || entities().length || trainingCount())) problems.push('empty');
      }
    }
    setScope('all');
    S.read = [];
    save();
    return problems;
  });
  assert.deepEqual(checks, []);
  await page.evaluate(() => { S.read = ['g16']; save(); });
  await page.goto(base + '#events/binding');
  await page.locator('.eventDetail').waitFor();
  await page.goto(base + '#settings');
  await page.locator('#restore').waitFor({ state: 'attached' });
  await page.evaluate(() => { S.read = []; save(); });
  await page.goBack();
  await page.waitForFunction(() => root.dataset.route === '#events/binding');
  assert.equal(await page.locator('.eventDetail, .scene').count(), 0);
  await page.goto(base + '#tree/great');
  await page.locator('.gtWarning [data-confirm]').waitFor();
  assert.equal(await page.locator('.gtNode').count(), 0);
  await page.locator('.gtWarning [data-confirm]').click();
  await page.locator('.gtNode .print').first().waitFor({ state: 'attached' });
  assert.equal(await page.evaluate(() => availableEvents().length + entities().length), 0);
  assert.equal(await page.evaluate(() => S.safe), 2);
  await page.goto(base + '#events/binding');
  await page.waitForFunction(() => root.dataset.route === '#events/binding');
  assert.equal(await page.locator('.eventDetail, .scene').count(), 0);
  assert.deepEqual(await page.evaluate(() => [S.safe, entities().length, historyEntries().length]), [2, 0, 0]);
  assert(await page.evaluate(() => {
    const before = JSON.stringify([S.read, S.study, S.bookmarks, S.stars, S.sceneStars, S.eventStars]);
    clearHistory();
    return !S.recent.length && !S.trail.length && !Object.keys(S.visitedAt).length &&
      JSON.stringify([S.read, S.study, S.bookmarks, S.stars, S.sceneStars, S.eventStars]) === before;
  }));
  assert.deepEqual(errors, []);
  console.log('Browser migration, backup, personal books, cache, source filters and Great Tree isolation passed.');
}
if (!process.argv.includes('--unit')) (async () => {
  const browser = await chromium.launch();
  try { await verifyBrowser(browser); } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
