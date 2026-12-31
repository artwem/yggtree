// Run from the project root. Only the test page gets the extra scene.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { chromium } = require('playwright');

// Check the actual published catalog before loading the browser fixture.
function checkPilot() {
  const context = vm.createContext({S:{scope:'s',safe:2,read:[]}});
  context.window = context;
  for (const file of ['data','refs','books-data','events','app']) {
    let src = fs.readFileSync(file + '.js','utf8');
    if (file === 'app') src = src.slice(src.indexOf('const db ='),src.indexOf('function sigil'));
    vm.runInContext(src,context);
  }
  const run = script => vm.runInContext(script,context);
  for (const [chapter,id] of [['s2','gylfi'],['s26','oak-sword'],['s47','wings']]) {
    context.S.read = [chapter];
    const expected = {s2:'gylfi,hall-arrival',s26:'oak-sword,stranger-oak',
      s47:'wings,captive-smith,smith-revenge,split-ring,feather-work,archer-ruse,brothers-home'};
    assert.equal(run('availableEvents().map(e => e.id).join()'),expected[chapter]);
    assert.equal(run('scenesForChapter(chap[S.read[0]],0)[0].id'),id);
    context.S.scope = 'g';
    assert.equal(run('availableEvents().length'),0);
    context.S.scope = 's';
  }
  context.citation = ([c,p]) => c + '/' + p;
  context.esc = x => x;
  context.S.read = ['s26'];
  const forward = "eventNeighbors('oak-sword',{chapter:'s26'},true)";
  assert.equal(run(forward),'');
  context.S.read.push('s34');
  assert.match(run(forward),/#events\/anvil/);
  assert.match(run("eventNeighbors('anvil',{chapter:'s34'},false)"),/#events\/oak-sword/);
  context.S.read = ['s2','s3'];
  assert.match(run("eventNeighbors('gylfi',{chapter:'s2'},true)"),/#events\/creation/);
}
checkPilot();

async function check(browser) {
  const page = await browser.newPage({ serviceWorkers:'block', viewport:{width:320,height:640}, hasTouch:true });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(6000);
  const base = 'http://127.0.0.1:8123/';
  await page.route(base + '**', route => {
    const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    if (!/^(assets\/)?[\w.-]+$/.test(file) || !fs.existsSync(file)) {
      errors.push(file);
      return route.fulfill({status:404});
    }
    if (file !== 'events.js') return route.fulfill({path:file});
    const body = fs.readFileSync(file,'utf8').replace('const eventsById =', `
      const fixture = episode('second-shot','anvil','Вторая сцена','heroes',{},
        {...legacyEvents.find(e => e.id === 'bride').versions[0], facts:[0]});
      pictureDetails[fixture.id] = { test:{label:'Деталь',kind:'Предмет',point:[50,50],refs:{g17:[32,'Подпись']}} };
      fixture.storyId = 'bride';
      fixture.order = 2;
      eventCatalog.push(fixture);
      const eventsById =`);
    return route.fulfill({body,contentType:'application/javascript'});
  });
  await page.goto(base);
  await page.locator('#openAtlas').click();
  const go = async route => {
    await page.evaluate(route => go(...route.split('/')),route);
    await page.waitForFunction(route => root.dataset.route === atlasNav.canonical(route),route);
  };
  const data = await page.evaluate(() => {
    Object.assign(S,{scope:'g',safe:2,read:['g17'],sceneStars:['g17'],eventStars:['bride']});
    save();
    return {
      scenes:scenesForChapter(chap.g17).map(e => e.id),
      other:scenesForChapter(chap.s13).length,
      html:visuals.scene(chap.g17),
      fact:scenesForChapter(chap.g17,0).map(e => eventAnchor(e)).join(''),
      pilot:pilotEvents.map(e => {
        const v = e.versions[0];
        const refs = [...Object.keys(v.roles),...v.places,...v.objects];
        const details = Object.values(pictureDetails[e.id]);
        return {id:e.id, chapter:v.chapter, enabled:eventsById.has(e.id), star:e.starId,
          valid:v.facts.every(i => chap[v.chapter].facts[i]) &&
            refs.every(id => db[id] && REFS[id].some(([c]) => c === v.chapter)) &&
            details.every(d => v.paragraphs.includes(d.refs[v.chapter][0])),
          paragraphs:v.paragraphs};
      }),
    };
  });
  assert.deepEqual(data.scenes,['bride','hammer-demand','bridal-veil','second-shot']);
  assert.equal(data.other,0);
  assert.equal(data.html.match(/data-event=/g).length,4);
  assert.match(data.fact,/#events\/second-shot/);
  assert.doesNotMatch(data.fact,/#events\/bride/);
  const paras = fs.existsSync('work/chapters.json') && JSON.parse(fs.readFileSync('work/chapters.json'));
  for (const e of data.pilot) {
    assert(e.valid,e.id);
    assert.equal(e.star,'art-' + e.id);
    if (paras) for (const i of e.paragraphs) assert(paras[e.chapter][i-1]?.trim());
    assert(e.enabled,e.id);
    for (const size of ['plate','original'])
      assert(fs.existsSync('assets/' + size + '-v1-' + e.id + '.webp'));
  }
  await go('books/timeline');
  await page.locator('.bk-cover[href="#books/g"]').tap();
  await page.locator('.bk-entry [href="#books/g17"]').tap();
  await page.locator('.bk-scenes .scene[href="#events/second-shot"]').tap();
  assert.equal(await page.locator('.eventDetail [data-event=second-shot]').getAttribute('data-image'),'anvil');
  await page.locator('.eventDetail [data-event=second-shot]').tap();
  await page.locator('#viewer [data-list=sceneStars]').tap();
  const study = page.getByRole('button',{name:'Изучить картину'});
  await study.tap();
  await page.locator('.mark').tap();
  assert.match(await page.locator('.roleInfo').innerText(),/Предмет · Деталь/);
  await page.keyboard.press('Escape');
  await go('gallery/events');
  await page.locator('.atlasGrid [data-event=bride]').tap();
  await study.tap();
  await page.locator('.caption button').last().press('Enter');
  assert.equal(await page.locator('.roleInfo [href="#books/g17/145"]').count(),1);
  assert.equal(await page.locator('.roleInfo [href^="#books/s"]').count(),0);
  await page.locator('[data-plus]').tap();
  assert(await page.locator('.mark[aria-pressed=true]').evaluate(b => {
    const r = b.getBoundingClientRect(), p = b.parentElement.getBoundingClientRect();
    return Math.abs(r.width-34)<1 && Math.abs(r.left+r.width/2-p.left-p.width*.57)<1;
  }));
  await page.locator('[data-next]').tap();
  assert.equal(await page.locator('.mark').count(),0);
  await page.keyboard.press('Escape');
  await page.evaluate(() => { S.read.push('g10'); save(); });
  await go('events/ash');
  await page.locator('.eventDetail [data-event=ash]').tap();
  await study.tap();
  await page.locator('.mark[aria-label="Иггдрасиль"]').tap();
  await page.locator('.roleInfo [href="#person/yggdrasil"]').tap();
  await page.locator('#sheet .primary[href="#person/yggdrasil"]').tap();
  await page.waitForURL('**/#person/yggdrasil');
  await go('settings');
  const download = page.waitForEvent('download');
  await page.locator('#dump').click();
  const buffer = fs.readFileSync(await (await download).path());
  await page.evaluate(() => { S.sceneStars = []; S.eventStars = []; save(); });
  page.once('dialog', d => d.accept());
  await Promise.all([page.waitForEvent('load'),page.locator('#restore').setInputFiles({
    name:'save.json', mimeType:'application/json',buffer,
  })]);
  assert.deepEqual(await page.evaluate(() => [S.sceneStars,S.eventStars]),[['g17','art-second-shot'],['bride']]);
  await go('saved/art');
  assert.deepEqual(await page.locator('.feature .scene').evaluateAll(nodes => nodes.map(n => n.dataset.event)),
    ['second-shot','bride']);
  assert.deepEqual(errors,[]);
  console.log('Chapter scenes, pilot references, timeline, marks, scope, zoom, save round trip OK');
}
chromium.launch().then(async browser => {
  try { await check(browser); } finally { await browser.close(); }
}).catch(e => { console.error(e); process.exitCode = 1; });
