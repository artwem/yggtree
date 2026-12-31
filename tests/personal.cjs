const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const errors = [];
  async function fresh(hash) {
    const page = await browser.newPage({serviceWorkers:'block', viewport:{width:320,height:640}});
    page.setDefaultTimeout(5000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('dialog', d=>d.accept());
    await page.route('http://localhost:8237/**', r=>{
      const file = new URL(r.request().url()).pathname.slice(1) || 'index.html';
      return /^(assets\/)?[\w.-]+\.(js|css|html|woff2|webp|svg|png|webmanifest)$/.test(file) && fs.existsSync(file)
        ? r.fulfill({path:file}) : r.fulfill({status:404});
    });
    await page.goto('http://localhost:8237/#' + hash);
    return page;
  }
  try {
    const p = await fresh('more');
    async function route(hash, selector) {
      await p.evaluate(hash=>go(...hash.split('/')),hash);
      await p.locator(selector).first().waitFor();
      assert(await p.evaluate(()=>document.documentElement.scrollWidth <= innerWidth), hash + ' overflows');
    }
    await p.locator('.more-groups').waitFor();
    assert.deepEqual(await p.evaluate(() => {
      const now = new Date(2026, 11, 31, 12);
      const visits = [31,30,28,27,null].map((day, i) => ({
        route: 'person/' + i, at: day ? +new Date(2026, 11, day) : null,
      }));
      return [...visitGroups(visits, now)].map(([title, entries]) => [title, entries.length]);
    }), [['Сегодня',1],['Вчера',1],['На этой неделе',1],['Ранее',2]]);
    assert.deepEqual(await p.locator('.more-groups a').evaluateAll(nodes=>nodes.map(a=>a.hash)),
      ['#saved','#saved/history','#books','#facts','#study','#settings','#offline','#about']);
    await p.click('.more-groups [href="#books"]');
    await p.check('[name=safe]');
    await p.click('[href="#books/g"]');
    await p.click('[data-book-action="read:g12"]');
    await p.click('.bk-entry a[href="#books/g12"]');
    await p.locator('.bk-summary').waitFor();
    const story = p.locator('.bk a[href^="#events/"]').first();
    await story.click();
    await p.waitForURL(/#events\//);
    await p.goBack();
    await p.locator('.bk-summary').waitFor();
    await route('settings','#appearance select');
    assert(await p.isChecked('[name=safe]'));
    await p.uncheck('[name=safe]');
    await p.selectOption('#scope','s');
    await route('books/g12','.bk [data-book-action=reset]');
    assert.equal(await p.locator('.bk-summary,.bk-scenes').count(),0);
    await p.click('[data-book-action=reset]');
    await p.locator('.bk-summary').waitFor();
    assert.equal(await p.evaluate(()=>S.scope),'all');
    await route('settings','#appearance select');
    await p.selectOption('[name=size]','extra');
    await p.selectOption('[name=theme]','dark');
    await route('books/g','input[type=search]');
    assert(!await p.isChecked('[name=safe]'));
    const hash = await p.evaluate(()=>BOOK_EDITIONS.g.hash);
    const file = fs.readdirSync('.').find(f=>f.endsWith('.epub') &&
      require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex') === hash);
    if (file) {
      await p.setInputFiles('.bk-import input',file);
      await p.locator('.bk-notice').filter({hasText:'подключена'}).waitFor();
    }
    await p.fill('input[type=search]','Мьёлльнир');
    await p.locator('.bk-results a').first().click();
    await p.locator('.bk-summary').waitFor();
    await p.goBack();
    assert.equal(await p.inputValue('input[type=search]'),'Мьёлльнир');
    await p.evaluate(()=>{
      toggle(S.bookmarks,'g12:143',100);
      toggle(S.stars,'thor',200);
      toggle(S.factStars,'g12-0',300);
      recentQueries('Тор');
      recordVisit('person/thor');
      recordVisit('books/g12/143');
      recordVisit('books/g12');
    });
    await route('saved','#savedFilter');
    assert.deepEqual(await p.locator('.saved-row a').evaluateAll(a=>a.map(x=>x.hash)),['#facts/g12-0','#person/thor','#books/g12/143']);
    await p.locator('.saved-row button').nth(1).click();
    assert.equal(await p.locator('.saved-row').count(),2);
    await p.click('#toast button');
    await p.locator('.saved-row a[href="#person/thor"]').waitFor();
    assert.equal(await p.evaluate(()=>S.savedAt['stars:thor']),200);
    await p.selectOption('#savedFilter','books');
    await p.waitForURL(/#saved\/books/);
    assert.equal(await p.locator('.saved-row').count(),1);
    await route('saved/history','#clearTrail');
    assert.equal(await p.locator('.personal-link[href^="#books/g12"]').count(),1);
    await p.click('#clearTrail');
    assert.deepEqual(await p.evaluate(()=>[S.trail,S.recent,S.read,S.bookmarks,S.stars]),[[],[],['g12'],['g12:143'],['thor']]);
    assert.deepEqual(await p.evaluate(()=>recentQueries()),[]);
    await route('about','a[href^="https://github.com"]');
    await route('settings','#dump');
    await p.setInputFiles('#restore',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await p.locator('#restoreError:not(:empty)').waitFor();
    const [download] = await Promise.all([p.waitForEvent('download'),p.click('#dump')]);
    const backup = fs.readFileSync(await download.path(),'utf8');
    if (file) {
      const excerpt = await p.evaluate(()=>new Promise(resolve=>{
        indexedDB.open('yggtree-library').onsuccess = e=>{
          const store = e.target.result.transaction('books').objectStore('books');
          store.get(BOOK_EDITIONS.g.hash).onsuccess = event=>resolve(event.target.result.g12[142]);
        };
      }));
      assert(excerpt.includes('рукоятка'));
      assert(!backup.includes(JSON.stringify(excerpt)));
    }
    const other = await fresh('settings');
    await Promise.all([other.waitForEvent('load'),other.setInputFiles('#restore',
      {name:'yggtree.json',mimeType:'application/json',buffer:Buffer.from(backup)})]);
    await other.locator('#dump').waitFor();
    assert.deepEqual(await other.evaluate(()=>[S.theme,S.read,S.bookmarks,S.stars]),['dark',['g12'],['g12:143'],['thor']]);
    if (file) {
      await other.evaluate(()=>go('books','g12','143'));
      await other.locator('.bk-passage, .bk-import').first().waitFor();
      assert.equal(await other.locator('.bk-focus').count(),0);
      await route('books/g12/143','.bk-focus');
    }
    assert.deepEqual(errors,[]);
    console.log('Menu, reading, history, favorites, undo, settings and backup OK');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
