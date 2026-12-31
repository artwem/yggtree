const fs = require('node:fs');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 320, height: 640 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.setDefaultTimeout(5000);
    page.on('dialog', d => d.accept());
    await page.route('http://localhost:8237/', r =>
      r.fulfill({ contentType: 'text/html', body: '<main></main>' }));
    await page.goto('http://localhost:8237/');
    await page.addScriptTag({path:'books-data.js'});
    await page.evaluate(() => {
      Object.assign(window, {
        S: {read:[], scope:'all', safe:0, bookmarks:[]}, icon:()=>'', save:()=>{},
        esc: x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),
        entities:()=>[], chapterEvent:()=>'', recordVisit:()=>{},
        visible: c => (S.scope === 'all' || S.scope === c.book) && (!S.safe || S.read.includes(c.id)),
        inBook: c => S.scope === 'all' || S.scope === c.book,
        setProtection: value => S.safe = value,
        toggle: (a, v) => a.includes(v) ? a.splice(a.indexOf(v),1) : a.push(v),
        atlasNav: {patch: data => history.replaceState({...history.state,...data},'')},
      });
    });
    await page.addScriptTag({path:'books.js'});
    const open = (id,p) => page.evaluate(([id,p]) => {
      history.replaceState({},'');
      return renderBooks(document.querySelector('main'),id,p);
    },[id,p]);
    const assertWidth = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const input = page.locator('input[type=file]');
    await open();
    assert.equal(await page.locator('.bk-cover').count(),2);
    await assertWidth();
    await page.check('[name=safe]');
    await open('g');
    assert.equal(await page.locator('.bk-tick').count(),18);
    assert.equal(await page.evaluate(() => document.body.innerText.includes(CHAPTERS.find(c=>c.id==='g12').title)),false);
    await page.click('[data-book-action="read:g12"]');
    await assertWidth();
    await input.setInputFiles({name:'invalid.epub',mimeType:'application/epub+zip',buffer:Buffer.from('bad')});
    await page.getByText('Другое издание',{exact:false}).waitFor();
    assert.deepEqual(await page.evaluate(()=>S.read), ['g12']);
    const files = fs.readdirSync('.').filter(path => path.endsWith('.epub'));
    const expected = JSON.parse(fs.readFileSync('work/chapters.json','utf8'));
    for (const book of ['g','s']) {
      await open(book);
      const hash = await page.evaluate(book=>BOOK_EDITIONS[book].hash,book);
      const file = files.find(f=>require('node:crypto').createHash('sha256').update(fs.readFileSync(f)).digest('hex') === hash);
      assert(file, 'Нет локального EPUB ' + book);
      await input.setInputFiles(file);
      await page.locator('.bk-notice').filter({hasText:'подключена'}).waitFor();
      assert.deepEqual(await page.evaluate(()=>S.read), ['g12']);
    }
    const data = await page.evaluate(async () => {
      const db = await new Promise(resolve => indexedDB.open('yggtree-library').onsuccess = e => resolve(e.target.result));
      return new Promise(resolve => db.transaction('books').objectStore('books').getAll().onsuccess =
        e => resolve(Object.assign({}, ...e.target.result)));
    });
    assert.equal(Object.keys(data).length,61);
    assert.deepEqual(Object.keys(expected).filter(k=>JSON.stringify(data[k])!==JSON.stringify(expected[k])),[]);
    await open('g');
    await page.fill('input[type=search]','Мьёлльнир');
    assert(await page.locator('.bk-link').count() > 0);
    await open('g12',143);
    assert((await page.locator('.bk-focus').textContent()).includes('рукоятка'));
    await page.click('[data-book-action^="mark:"]');
    await page.click('[data-book-action="read:g12"]');
    assert.equal(await page.locator('.bk-focus,.bk-summary').count(),0);
    await page.click('[data-book-action="read:g12"]');
    assert.equal(await page.locator('.bk-focus').count(),1);
    await assertWidth();
    await open('g');
    await page.click('[data-book-action="remove:g"]');
    await input.waitFor();
    assert.deepEqual(await page.evaluate(()=>S.bookmarks),['g12:143']);
    await open('s');
    assert.equal(await page.locator('[data-book-action="remove:s"]').count(),1);
    assert.deepEqual(errors,[]);
    console.log('Both EPUBs, 61 chapters, invalid edition, bookmarks, protection and removal OK');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
