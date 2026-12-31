// Run from the repository root with the stage 05 commit available locally.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');
const { entries } = require('../docs/plan/05-register.json');
const registered = entries.flatMap(e => e.optional ? [e.optional.file] : []);
const originals = [...registered, ...fs.readdirSync('assets').sort()
  .filter(name => /^original-v1-.*\.webp$/.test(name) && !registered.includes('assets/' + name))
  .map(name => 'assets/' + name)];
const epubs = fs.readdirSync('.').filter(file => file.endsWith('.epub'));
const shots = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'finish-'));
const errors = [];
let legacy = true, revision = false, interrupt = false, disconnected = false;
const requests = [];
const old = new Map();
const server = require('node:http').createServer((req, res) => {
  if (disconnected) return res.destroy();
  const file = req.url.split('?')[0].replace(/^\/yggtree\//, '') || 'index.html';
  if (!/^(assets\/)?[a-z0-9-]+\.(html|css|js|webp|svg|png|webmanifest|woff2)$/.test(file) ||
      !fs.existsSync(file)) return res.writeHead(404).end();
  if (req.headers['x-yggtree-download']) {
    requests.push(file);
    if (interrupt && requests.length > 3) return res.destroy();
  }
  const type = file.split('.').pop();
  res.setHeader('content-type', ({js:'application/javascript',css:'text/css',html:'text/html',
    svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/manifest+json'})[type] || 'image/' + type);
  res.setHeader('cache-control','no-store');
  if (legacy && !file.startsWith('assets/')) {
    if (!old.has(file)) old.set(file, execFileSync('git',['show','f1edaaf:' + file],{maxBuffer:8000000}));
    return res.end(old.get(file));
  }
  if (revision && file === 'sw.js')
    return res.end(fs.readFileSync(file,'utf8').replace(/shell-[0-9a-f]{14}/,'shell-00000000000000'));
  res.end(fs.readFileSync(file));
});

async function route(p, hash) {
  await p.evaluate(hash => go(...hash.split('/')), hash);
  await p.waitForFunction(hash => root.dataset.route === (window.atlasNav?.canonical(hash) || '#' + hash),hash);
}
async function upgrade(p) {
  await p.evaluate(async () => {
    const changed = new Promise(resolve => navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
    await (await navigator.serviceWorker.ready).update();
    await changed;
  });
  await p.reload();
  await p.locator('#offline .volume:not(:empty), #dump').first().waitFor();
}
async function journey(p, imported) {
  await route(p,'tree/family/odin');
  const consent = p.getByRole('button',{name:'Показать древо',exact:true});
  if (await consent.isVisible()) await consent.click();
  await p.locator('.gtZoom button:last-child').click();
  const view = () => p.locator('.gtWorld').evaluate(el => el.style.transform);
  const before = await view();
  await p.locator('.gtMap aside a[href="#person/odin"]').click();
  await p.locator('.profile').waitFor();
  await p.keyboard.press('/');
  await p.locator('#sheet input').fill('бог грома');
  await p.locator('#sheet .entry[href="#person/thor"]').first().click();
  await p.locator('#articleRelations a[data-preview]').first().click();
  await p.locator('#sheet .primary').click();
  await p.locator('#nav [href="#events"]').click();
  if (new URL(p.url()).hash !== '#events') await p.locator('#nav [href="#events"]').click();
  await p.locator('.storyFeed [href="#events/farewell"]').click();
  await p.locator('.storySources summary').click();
  await p.locator('.storySources [href^="#books/g33/"]').first().click();
  await p.locator(imported ? '.bk-focus' : '.bk-import').waitFor();
  for (let i=0; i<14 && !new URL(p.url()).hash.startsWith('#tree/'); i++) await p.goBack();
  if (await consent.isVisible()) await consent.click();
  assert.equal(await view(),before);
  assert(await p.locator('.gtMap aside a[href="#person/odin"]').isVisible());
}
async function backup(p) {
  const file = p.waitForEvent('download');
  await p.locator('#dump').click();
  return JSON.parse(fs.readFileSync(await (await file).path(),'utf8')).data;
}
async function library(p) {
  return p.evaluate(async () => {
    const db = await new Promise(resolve => {
      indexedDB.open('yggtree-library').onsuccess = e => resolve(e.target.result);
    });
    const data = await new Promise(resolve => {
      db.transaction('books').objectStore('books').getAll().onsuccess = e => resolve(e.target.result);
    });
    db.close();
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data))))];
  });
}
async function migration(browser, url) {
  const ctx = await browser.newContext({viewport:{width:360,height:800}});
  const page = async () => {
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(e.message));
    p.setDefaultTimeout(10000);
    await p.goto(url);
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    return p;
  };
  let p = await page();
  await p.locator('#openAtlas').click();
  if (epubs.length === 2) {
    await route(p,'books');
    await p.locator('.bk-import input').setInputFiles(epubs);
    await p.locator('.bk [role=status]').filter({hasText:'Светланов'}).waitFor();
  }
  const db = epubs.length === 2 && await library(p);
  await route(p,'study');
  await p.getByText('Тренировка дня · 10', {exact:true}).click();
  await p.getByText('Не помню', {exact:true}).click();
  await p.getByText('Далее', {exact:true}).click();
  assert.equal(await p.evaluate(() => studyStats().due),1);
  await route(p,'books/g12/143');
  await p.locator('.bk').waitFor();
  await p.evaluate(async () => {
    Object.assign(S,{scope:'g',safe:2,read:CHAPTERS.filter(c=>c.book==='g' && c.id!=='g47').map(c=>c.id),
      stars:['thor'],sceneStars:['s34'],eventStars:['farewell'],bookmarks:['g12:143'],appearance:{motion:'off'}});
    save();
    await caches.open('yggtree-other');
    const foreign = await caches.open('yggtree-1234567890abcd');
    await foreign.put('/other/index.html',new Response('other'));
  });
  await route(p,'settings');
  const previous = await backup(p);
  const migrated = { ...previous, layout: previous.layout === 'list' ? 'list' : 'gallery',
    savedAt: {}, visitedAt: {} };
  legacy = false;
  await upgrade(p);
  assert.deepEqual(await backup(p),migrated);
  await p.locator('[name=safe]').uncheck();
  p.once('dialog', d => d.accept());
  await Promise.all([p.waitForEvent('load'), p.locator('#restore').setInputFiles({
    name:'05.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({yggtree:1,data:previous})),
  })]);
  assert.deepEqual(await backup(p),migrated);
  const keys = await p.evaluate(() => caches.keys());
  assert.equal(keys.length,3);
  assert(keys.includes('yggtree-other') && keys.includes('yggtree-1234567890abcd'));
  await route(p,'offline');
  const save = () => p.locator('#offline button').first().click();
  const volume = async n => {
    await p.locator('#offline .volume').filter({hasText:'Сохранено '+n+' из '+originals.length}).waitFor();
    if (n===originals.length) await p.getByText('Все оригиналы доступны офлайн.').waitFor();
  };
  await volume(0);
  interrupt = true;
  await save();
  await p.getByText(/Загрузка прервана/).waitFor();
  await volume(3);
  interrupt = false;
  await p.reload();
  await volume(3);
  await p.evaluate(() => {
    const put = Cache.prototype.put;
    let budget = 2;
    Cache.prototype.put = function(...args) {
      if (!budget--) throw new DOMException('Quota','QuotaExceededError');
      return put.apply(this,args);
    };
  });
  await save();
  await p.getByText(/Не хватает места/).waitFor();
  await volume(5);
  await p.reload();
  await volume(5);
  requests.length = 0;
  await save();
  await volume(originals.length);
  assert.deepEqual(requests,originals.slice(5));
  await p.evaluate(async file => {
    const cache = await caches.open((await caches.keys()).find(k=>k.endsWith(':originals')));
    const data = new Uint8Array(await (await cache.match(file)).arrayBuffer());
    data[50] ^= 1;
    await cache.put(file,new Response(data));
  },originals[0]);
  await p.reload();
  await volume(originals.length-1);
  await save();
  await volume(originals.length);
  assert.equal(requests.at(-1),originals[0]);
  revision = true;
  await upgrade(p);
  await volume(originals.length);
  assert.equal((await p.evaluate(() => caches.keys())).length,4);
  await p.close();
  await ctx.setOffline(true);
  p = await page();
  await route(p,'offline');
  await volume(originals.length);
  await route(p,'settings');
  assert.deepEqual(await backup(p),migrated);
  await route(p,'events/anvil');
  assert.equal(await p.locator('.eventDetail').count(),0);
  await route(p,'gallery/events');
  assert.equal(await p.locator('[data-image=anvil]').count(),0);
  await p.locator('[data-image=bride]').click();
  await p.waitForFunction(() => $('.stage .painting').style.backgroundImage.includes('original-v1-bride'));
  await p.keyboard.press('Escape');
  await route(p,'offline');
  await volume(originals.length);
  await route(p,'settings');
  const before = await backup(p);
  await route(p,'offline');
  p.once('dialog', d => d.accept());
  await p.locator('#offline button').last().click();
  await volume(0);
  await route(p,'settings');
  assert.deepEqual(await backup(p),before);
  await route(p,'offline');
  if (db) assert.deepEqual(await library(p),db);
  await p.reload();
  await volume(0);
  await route(p,'events/bride');
  await p.locator('.eventDetail [data-event=bride]').click();
  await p.getByText('Миниатюра',{exact:true}).waitFor();
  await p.keyboard.press('Escape');
  await journey(p,!!db);
  await p.evaluate(() => { Object.assign(S,{scope:'all',safe:0}); save(); });
  await route(p,'events');
  assert.equal(await p.locator('.storyCard').count(),96);
  await route(p,'gallery/events');
  assert.equal(await p.locator('.atlasGrid .scene').count(),await p.evaluate(() => eventCatalog.length));
  await p.evaluate(async () => {
    for (const id of ['sagas','baldr','ash','wall','mead','apples','sword','fishing','net','lights','norns','duel']) {
      const img = new Image();
      img.src = 'assets/' + (['sagas','baldr'].includes(id) ? '' : 'scene-') + id + '.webp';
      await img.decode();
    }
  });
  await ctx.close();
  console.log('05 migration, interrupted download, quota, integrity, update, offline restart, cleanup and journey OK',!!db);
}
async function restart(url) {
  const dir = fs.mkdtempSync(path.join(shots,'chromium-'));
  let context;
  try {
    context = await chromium.launchPersistentContext(dir);
    const first = context.pages()[0];
    await first.goto(url);
    await first.locator('#openAtlas').click();
    await route(first,'offline');
    await first.locator('#offline button:enabled').first().press('Enter');
    await first.getByText('Все оригиналы доступны офлайн.').waitFor();
    await context.close();
    disconnected = true;
    context = await chromium.launchPersistentContext(dir,{offline:true});
    const second = context.pages()[0];
    await second.goto(url + '#offline');
    await second.getByText('Все оригиналы доступны офлайн.').waitFor();
    await route(second,'person/mjolnir');
    await second.locator('[data-plate=mjolnir]').click();
    await second.locator('.fullPlate[src*="original-v1-mjolnir"]').evaluate(img=>img.decode());
    console.log('Cold Chromium restart with server disconnected OK');
  } finally {
    disconnected = false;
    await context?.close();
    assert.equal(path.dirname(fs.realpathSync(dir)),fs.realpathSync(shots));
    fs.rmSync(dir,{recursive:true,maxRetries:3});
  }
}
async function layouts(browser,url) {
  const p = await browser.newPage({deviceScaleFactor:0.5});
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(8000);
  await p.goto(url);
  await p.locator('#openAtlas').click();
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  await p.context().setOffline(true);
  await p.reload();
  await journey(p,false);
  for (const [width,height] of [[360,800],[390,830],[780,390],[1280,900]]) {
    await p.setViewportSize({width,height});
    for (const theme of ['light','dark']) for (const decor of ['full','plain']) {
      await p.evaluate(({theme,decor}) => {
        S.theme=theme;
        S.appearance={decor,size:'extra',contrast:decor==='full'?'normal':'high',motion:'off'};
        Object.assign(document.documentElement.dataset,S.appearance,{theme}); paint();
      },{theme,decor});
      for (const hash of ['home','person/thor','tree/family/odin','events','gallery/worlds','settings','offline','search']) {
        if (hash==='search') {
          await p.keyboard.press('/');
          await p.locator('#sheet input').fill('бог грома');
        } else await route(p,hash);
        if (hash==='offline') {
          await p.locator('#offline .volume:not(:empty)').waitFor();
          await p.locator('#offline button').first().focus();
        }
        assert(await p.evaluate(decor => {
          const doc=document.documentElement;
          const sheet=document.querySelector('#sheet');
          return doc.scrollWidth<=innerWidth && (!sheet || sheet.scrollWidth<=sheet.clientWidth) &&
            (getComputedStyle(document.body).backgroundImage!=='none')===(decor==='full') &&
            !document.getAnimations().length;
        },decor),[width,theme,decor,hash].join(' '));
        await p.screenshot({path:shots+'/'+[width,theme,decor,hash.split('/')[0]].join('-')+'.png'});
        if (hash==='search') {
          await p.keyboard.press('Escape');
          await p.locator('#sheet').waitFor({state:'detached'});
        }
      }
    }
  }
  await p.evaluate(async () => {
    const shell = await caches.open((await caches.keys()).find(key=>key.includes(':shell-')));
    await shell.delete('assets/plate-v1-anvil.webp');
  });
  await route(p,'offline');
  await p.getByText(/Базовая версия загружена не полностью/).waitFor();
  assert.equal(await p.getByText('Атлас готов к работе офлайн').count(),0);
  await p.close();
  console.log('Offline without EPUB, themes, contrast, decorations and layouts OK',shots);
}
(async () => {
  const browser = await chromium.launch();
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const url = 'http://127.0.0.1:'+server.address().port+'/yggtree/';
  try {
    await migration(browser,url);
    await restart(url);
    await layouts(browser,url);
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
