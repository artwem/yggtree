// Open old bookmarks in new tabs, including the first paint after reload.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const { chromium } = require('playwright');

const bookmarks = [
  ['home', /Персонажи/], ['people', /Персонажи|Каталог/],
  ['person/thor', /Тор/], ['person/thor/family', /Тор/], ['person/loki/links', /Локи/],
  ['tree', /Древо|древо/], ['tree/great', /Древо|древо/],
  ...['family','close','branches','graph'].map(mode => ['tree/' + mode + '/odin', /Один/]),
  ['tree/path', /связ|Сравн|путь/i], ['tree/worlds/asgard', /Асгард/],
  ['tree/time', /Гейман/], ['events/timeline', /Гейман/],
  ['events/farewell', /Бальдр/], ['events/theme/journeys', /Путешествия Тора/],
  ['gallery/events', /События|Картины|Истории/],
  ['books/g12/143', /Сокровища богов/],
  ['facts/g33-6', /Бальдр/], ['facts/edda', /Эдда/],
  ['facts/pairs', /Персонажи|геро|Каталог/], ['facts/atlas', /Персонажи|геро|Каталог/],
  ['study/g33', /Смерть Бальдра/], ['saved/history', /История/], ['saved/events', /Бальдр/],
];

const server = http.createServer((req, res) => {
  const match = /^\/yggtree\/((?:assets\/)?[\w-]+\.(js|css|html|webmanifest|woff2|svg|webp|png))?(?:\?.*)?$/.exec(req.url);
  const name = match && (match[1] || 'index.html');
  if (!name || !fs.existsSync(name)) return res.writeHead(404).end();
  const ext = match[2] || 'html';
  res.setHeader('content-type', ({ js:'application/javascript',css:'text/css',html:'text/html',
    webmanifest:'application/manifest+json',woff2:'font/woff2',svg:'image/svg+xml' })[ext] || 'image/' + ext);
  res.end(fs.readFileSync(name));
});

async function check(browser, url, safe, cases) {
  const context = await browser.newContext({ viewport:{width:320,height:640}, hasTouch:true,
    serviceWorkers:'block', reducedMotion:'reduce', storageState:{cookies:[], origins:[{
      origin:new URL(url).origin, localStorage:[{name:'yggtree.v1', value:JSON.stringify({
        safe, read:[], scope:'all', chooseReadingMode:false, eventStars:['farewell'], stars:['thor'],
        trail:['events/farewell','person/thor'], recent:['thor']
      })}]
    }]} });
  const errors = [];
  if (safe) await context.addInitScript(() => {
    window.leaks = [];
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType !== 1 || !node.closest('main,dialog,#toast')) continue;
        if (/Прощание с Бальдром|Сигурд испытывает Грам|Сокровища богов|plate-v1-anvil/.test(node.outerHTML))
          window.leaks.push(node.tagName);
      }
    }).observe(document, {childList:true,subtree:true});
  });
  for (const [hash, pattern] of cases) {
    const p = await context.newPage();
    p.on('pageerror', e => errors.push(hash + ' ' + e.message));
    try {
      await p.goto(url + '#' + hash);
      for (const reload of [false,true]) {
        if (reload) await p.reload();
        await p.waitForFunction(() => document.querySelector('#root')?.innerText.trim(), null, {timeout:3000});
        const data = await p.evaluate(() => ({
          text:[...document.querySelectorAll('header,#root,dialog[open]')].map(el => el.innerText).join(' '),
          overflow:document.documentElement.scrollWidth - innerWidth, leaks:window.leaks || []
        }));
        assert.deepEqual(data.leaks,[]);
        assert.match(data.text,pattern);
        assert.doesNotMatch(data.text,/\b(?:undefined|NaN)\b/);
        assert(data.overflow <= 1, 'overflow ' + data.overflow);
      }
    } catch (e) {
      errors.push(hash + ' ' + e.message.slice(0,320));
    } finally { await p.close(); }
  }
  await context.close();
  return errors;
}

(async () => {
  const browser = await chromium.launch();
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  try {
    const url = 'http://127.0.0.1:' + server.address().port + '/yggtree/';
    const locked = ['events/farewell','events/anvil','books/g12/143','facts/g33-6','person/thor']
      .map(hash => [hash,/защит|прочита|доступ|огранич|скры/i]);
    locked.push(['saved/history', /История/], ['saved/events', /Избранное/]);
    for (const mode of ['great','path','family','close','branches','graph'])
      locked.push(['tree/' + mode + '/odin',/спойлер/i]);
    const errors = [...await check(browser,url,0,bookmarks), ...await check(browser,url,2,locked)];
    assert.deepEqual(errors,[]);
    console.log(bookmarks.length + locked.length,'direct routes and reloads OK');
  } finally { await browser.close(); server.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
