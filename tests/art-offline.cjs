const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');
const build = require('../scripts/episode-art-offline.cjs');

const worker = build();
assert(worker === fs.readFileSync('sw.js', 'utf8'), 'Rebuild sw.js before testing');
let offline = false;
const downloads = [];
const server = require('node:http').createServer((req, res) => {
  if (offline) return res.destroy();
  const file = req.url.split('?')[0].replace(/^\/yggtree\//, '') || 'index.html';
  if (!/^(assets\/)?[a-z0-9-]+\.(html|css|js|webp|svg|png|webmanifest|woff2)$/.test(file) ||
      !fs.existsSync(file)) return res.writeHead(404).end();
  if (req.headers['x-yggtree-download']) downloads.push(file);
  const type = file.split('.').pop();
  res.setHeader('content-type', ({js:'application/javascript',css:'text/css',html:'text/html',
    svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/manifest+json'})[type] || 'image/' + type);
  res.setHeader('cache-control','no-store');
  res.end(fs.readFileSync(file));
});

async function test(browser) {
  const url = 'http://127.0.0.1:' + server.address().port + '/yggtree/';
  const ctx = await browser.newContext({ isMobile:true, hasTouch:true, viewport:{ width:320, height:640 } });
  const errors = [];
  ctx.on('weberror', e => errors.push(e.error().message));
  let p;
  async function start() {
    p = await ctx.newPage();
    p.setDefaultTimeout(10000);
    await p.goto(url);
    if (await p.locator('#openAtlas').isVisible()) await p.locator('#openAtlas').tap();
    await p.waitForFunction(() => navigator.serviceWorker.controller);
  }
  async function route(hash) {
    await p.evaluate(hash => go(...hash.split('/')), hash);
    await p.waitForFunction(hash => root.dataset.route === atlasNav.canonical(hash), hash);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), hash);
  }
  async function open(id, full) {
    await p.locator('#root [data-image="' + id + '"]').first().tap();
    if (!full) await p.locator('#counter').filter({hasText:'Миниатюра'}).waitFor();
    await p.waitForFunction(file => document.querySelector('.stage .painting')?.style.backgroundImage.includes(file),
      (full ? 'original' : 'plate') + '-v1-' + id + '.webp');
    await p.locator('.stage .painting').evaluate(async el => {
      const img = new Image();
      img.src = getComputedStyle(el).backgroundImage.split('"')[1];
      await img.decode();
    });
    assert(await p.locator('#viewer').evaluate(el => el.scrollWidth <= el.clientWidth));
  }
  const tap = selector => p.locator('#viewer ' + selector).tap();
  async function explore(id) {
    const marks = p.locator('#viewer .mark');
    assert.equal(await marks.count(),0);
    await tap('[data-identify]');
    const count = {gylfi:7, 'oak-sword':6, wings:5}[id] || await p.locator('#viewer .caption [data-point]').count();
    if (count) {
      assert.equal(await marks.count(),count,id);
      for (let i=0; i<count; i++) {
        const mark = marks.nth(i);
        await mark.tap();
        assert.equal(await mark.getAttribute('aria-pressed'),'true');
        assert((await p.locator('#viewer .roleInfo').innerText()).includes(await mark.getAttribute('aria-label')));
      }
    }
    await marks.first().tap();
    assert(await p.locator('#viewer .roleInfo').innerText());
    const before = await marks.first().boundingBox();
    await tap('[data-plus]');
    const after = await marks.first().boundingBox();
    assert(Math.abs(before.width - after.width) < 1);
    await tap('[data-reset]');
    if (process.env.ART_SHOTS)
      await p.screenshot({path:process.env.ART_SHOTS + '/marks-' + (id || 'anvil') + '-' + p.viewportSize().width + '.png'});
    await tap('[data-identify]');
    assert.equal(await marks.count(),0);
  }
  async function zoom() {
    const reset = p.locator('#viewer [data-reset]');
    await tap('[data-plus]');
    assert.equal(await reset.textContent(),'140%');
    await tap('[data-minus]');
    assert.equal(await reset.textContent(),'100%');
    const box = await p.locator('#viewer .stage').boundingBox();
    const cdp = await ctx.newCDPSession(p);
    const touch = (type, radius) => cdp.send('Input.dispatchTouchEvent', {
      type, touchPoints:radius ? [-1,1].map(sign => ({
        x:box.x + box.width/2 + sign * radius, y:box.y + box.height/2,
      })) : [],
    });
    await touch('touchStart',35);
    await touch('touchMove',70);
    await touch('touchEnd');
    await cdp.detach();
    assert(parseInt(await reset.textContent()) > 150);
    await tap('[data-reset]');
    assert.equal(await reset.textContent(),'100%');
  }
  await start();
  const {files, originals, collection} = await p.evaluate(() => new Promise(resolve => {
    const channel = new MessageChannel();
    channel.port1.onmessage = e => resolve(e.data);
    navigator.serviceWorker.controller.postMessage('inventory',[channel.port2]);
  }));
  const all = Object.keys(originals);
  // An older edition can share a URL and byte count with the current artwork.
  const sample = 'assets/original-v1-atli-ambush.webp';
  const replacement = await p.evaluate(async ({collection, sample, bytes}) => {
    const cache = await caches.open(collection);
    await cache.put(sample,new Response(new Uint8Array(bytes)));
    try {
      const saved = await fetch(sample+'?saved').then(r=>r.ok,()=>false);
      const data = await (await fetch(sample)).arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256',data);
      return {saved,hash:Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')};
    } finally { await cache.delete(sample); }
  },{collection,sample,bytes:originals[sample].bytes});
  assert.deepEqual(replacement,{saved:false,hash:originals[sample].sha256});
  for (const file of all) {
    assert(!files.includes(file));
    assert(files.includes(file.replace('original-', 'plate-')));
  }
  await route('gallery/events');
  const ids = await p.locator('.atlasGrid [data-image]').evaluateAll(els => els.map(el => el.dataset.image));
  const scenes = await p.evaluate(() => [...separateScenes]);
  assert.deepEqual(errors,[]);
  for (const id of scenes) assert(ids.includes(id) && originals['assets/original-v1-' + id + '.webp'],id);
  console.log('Gallery', ids.length, 'separate scenes', scenes);
  await open('bride',true);
  await zoom();
  await tap('[data-close]');
  await p.close();
  offline = true;
  await ctx.setOffline(true);
  await start();
  await route('events');
  await p.locator('.storyCard[href="#events/fishing/ox-bait"]').tap();
  await p.waitForFunction(() => root.dataset.route === '#events/fishing/ox-bait');
  await p.locator('.storySeries [aria-label="Следующая сцена"]').tap();
  assert.equal(await p.locator('#viewer[open]').count(),0);
  await p.locator('#root .scene[data-image=fishing]').first().tap();
  await p.locator('#viewer .painting').waitFor();
  assert.equal(await p.locator('#pictureTitle').innerText(),'Тор и Мировой змей');
  await zoom();
  await tap('[data-close]');
  await route('events/anvil');
  await open('anvil',false);
  await zoom();
  await explore();
  await tap('[data-close]');
  await route('gallery/events');
  await p.locator('.atlasGrid [data-image] .painting').evaluateAll(async images => {
    if (images.length !== eventCatalog.length || images.length < 34) throw Error('Missing paintings');
    for (const el of images) {
      const img = new Image();
      img.src = getComputedStyle(el).backgroundImage.split('"')[1];
      await img.decode();
    }
  });
  for (const id of scenes) {
    await open(id,false);
    await explore(id);
    await tap('[data-close]');
  }
  offline = false;
  await ctx.setOffline(false);
  await route('offline');
  await p.locator('#offline button').first().tap();
  await p.getByText('Все оригиналы доступны офлайн.').waitFor({timeout:30000});
  assert.deepEqual(downloads, all);
  await p.close();
  offline = true;
  await ctx.setOffline(true);
  await start();
  await p.setViewportSize({width:390,height:844});
  await route('gallery/events');
  for (const id of scenes) {
    await open(id,true);
    await zoom();
    await explore(id);
    await tap('[data-close]');
  }
  await route('offline');
  p.once('dialog', d => d.accept());
  await p.locator('#offline button').last().tap();
  await p.getByText('Загруженные оригиналы удалены.').waitFor();
  await p.reload();
  await route('gallery/events');
  await open('bride',false);
  assert.deepEqual(errors,[]);
  console.log('Mobile zoom, offline thumbnails,',all.length,'originals and removal OK');
}

(async () => {
  const browser = await chromium.launch();
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  try { await test(browser); }
  finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
