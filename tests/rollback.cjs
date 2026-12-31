// Run from the repository root. Only a temporary Chromium context is touched.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const { execFileSync } = require('node:child_process');
const { chromium } = require('playwright');

const revision = '6a08de7';
const git = (...args) => execFileSync('git', args, { maxBuffer: 16000000 });
const previous = new Map();
for (const name of git('ls-tree', '--name-only', revision).toString().trim().split(/\r?\n/)) {
  if (/\.(html|webmanifest|css|js)$/.test(name)) previous.set(name, git('show', revision + ':' + name));
}
for (const name of git('diff', '--name-only', '--diff-filter=MD', revision, '--', 'assets').toString().trim().split(/\r?\n/)) {
  if (name) previous.set(name, git('show', revision + ':' + name));
}
let legacy = true;
const server = http.createServer((req, res) => {
  const match = /^\/atlas\/((?:assets\/)?[\w.-]+\.(js|css|html|webmanifest|woff2|svg|webp|png))?(?:\?.*)?$/.exec(req.url);
  if (!match) return res.writeHead(404).end();
  const file = match[1] || 'index.html';
  const ext = match[2] || 'html';
  const data = legacy && previous.has(file) ? previous.get(file)
    : (!legacy || file.startsWith('assets/')) && fs.existsSync(file) && fs.readFileSync(file);
  if (!data) return res.writeHead(404).end();
  res.setHeader('content-type', ({ js:'application/javascript',css:'text/css',html:'text/html',
    webmanifest:'application/manifest+json',woff2:'font/woff2',svg:'image/svg+xml' })[ext] || 'image/' + ext);
  res.setHeader('cache-control','no-store');
  res.end(data);
});

async function swap(page, old) {
  legacy = old;
  const worker = old ? previous.get('sw.js') : fs.readFileSync('sw.js');
  const version = worker.toString().match(/shell-[0-9a-f]{14}/)[0];
  await page.evaluate(async () => {
    window.workerChanged = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { window.workerChanged = true; }, {once:true});
    await (await navigator.serviceWorker.ready).update();
  });
  await page.waitForFunction(() => window.workerChanged && navigator.serviceWorker.controller.state === 'activated');
  await page.evaluate(async version => {
    const shells = (await caches.keys()).filter(k => k.includes(':shell-'));
    if (shells.length !== 1 || !shells[0].endsWith(version)) throw Error(shells.join());
  }, version);
  await page.context().setOffline(true);
  try {
    await page.reload();
    await page.waitForFunction(() => window.S && document.querySelector('#root')?.innerText.includes('Тор'));
    assert.equal(await page.evaluate(() => fetch('app.js').then(r => r.text()).then(s => s.length)),
      (old ? previous.get('app.js') : fs.readFileSync('app.js')).toString().length);
    assert(await page.evaluate(async () => !!await caches.match('assets/original-v1-asgard.webp')));
  } finally {
    await page.context().setOffline(false);
  }
  console.log(version, 'offline OK');
}

(async () => {
  const browser = await chromium.launch();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(15000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.goto('http://127.0.0.1:' + server.address().port + '/atlas/#person/thor');
    await p.waitForFunction(() => navigator.serviceWorker.controller);
    const sample = {
      stars:['thor','odin'], bookmarks:['g12:143'], read:['g12','s34'], sceneStars:['s34'],
      eventStars:['farewell'], study:{cards:{'h.odin':{stage:3,due:24000,tries:4,hits:3}}}
    };
    await p.evaluate(async sample => {
      Object.assign(S,sample,{chooseReadingMode:false,safe:0,scope:'all'});
      save();
      const cache = await caches.open('yggtree:' + (await navigator.serviceWorker.ready).scope + ':originals');
      await cache.add('assets/original-v1-asgard.webp');
    }, sample);
    for (const old of [false,true,false]) {
      await swap(p,old);
      const states = await p.evaluate(() => [S, JSON.parse(localStorage.getItem('yggtree.v1'))]);
      for (const state of states) {
        for (const [key,value] of Object.entries(sample)) {
          assert.deepEqual(key === 'study' ? state.study.cards : state[key], key === 'study' ? value.cards : value, key);
        }
      }
      if (old) await p.evaluate(() => { S.theme = 'dark'; save(); });
    }
    assert.equal(await p.evaluate(() => S.theme),'dark');
    assert.deepEqual(errors,[]);
    console.log('Upgrade, rollback and second upgrade retained the profile and original');
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
