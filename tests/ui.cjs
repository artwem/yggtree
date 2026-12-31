const { chromium } = require('playwright'),
  assert = require('node:assert/strict'),
  fs = require('node:fs');
(async () => {
  const server = require('node:http').createServer((req, res) => {
    let file = req.url.split('?')[0].replace(/^\/yggtree\//, '') || 'index.html';
    if (
      !/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp|svg|png|webmanifest|woff2)$/.test(file) ||
      !fs.existsSync(file)
    ) {
      res.writeHead(404);
      res.end();
      return;
    }
    const mime = {
      js: 'application/javascript',
      css: 'text/css',
      html: 'text/html',
      webmanifest: 'application/manifest+json',
      woff2: 'font/woff2',
      svg: 'image/svg+xml',
    };
    const ext = file.split('.').pop();
    res.setHeader('content-type', mime[ext] || 'image/' + ext);
    res.end(fs.readFileSync(file));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const shots = fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'yggtree-'));
  console.log('Screenshots', shots);
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    const errors = [];
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e);
    });
    await p.goto(process.env.YGG_URL || 'http://127.0.0.1:' + server.address().port + '/yggtree/');
    await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 20000 });
    const base = p.url().split('#')[0];
    await testMenuSwitch(b, base);
    await testTouchMenu(b, base);
    await testAtlas(b, p.url(), errors, shots);
    await testEvents(b, p.url(), errors, shots);
    await testDiscovery(b, p.url(), errors, shots);
    await testPedigree(b, p.url(), errors);
    await testInterface(b, p.url(), errors);
    const reader = await b.newPage({ viewport: { width: 320, height: 740 } });
    await reader.goto(p.url());
    assert.equal(await reader.locator('.dailyFact').count(), 0);
    assert(await reader.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await reader.locator('#startReading').click();
    await reader.locator('[href="#books/g"]').waitFor();
    await reader.locator('#nav a[href="#home"]').click();
    assert.equal(await reader.locator('.scene, .dailyFact').count(), 0);
    await reader.locator('#landing a[href="#books"]').click();
    await reader.locator('[href="#books/g"]').click();
    await reader.locator('[data-book-action="read:g16"]').click();
    await reader.locator('#nav a[href="#home"]').click();
    await reader.waitForURL('**/#home');
    await reader.reload();
    await reader.locator('a.feature').waitFor();
    assert.equal(await reader.evaluate(() => S.safe), 2);
    assert(await reader.evaluate(() => atlasItems('events').some(e => e.versions.some(v => v.chapter === 'g16') &&
      $('a.feature').hash === '#events/' + e.id)));
    await reader.evaluate(() => go('tree', 'time'));
    await reader.waitForURL('**/#books');
    await reader.locator('.bk-cover[href="#books/g"]').click();
    await reader.locator('.bk-entry [href="#books/g16"]').click();
    const chapterArt = reader.locator('.bk-scenes .scene');
    await chapterArt.first().waitFor();
    assert.deepEqual(await chapterArt.evaluateAll(nodes => nodes.map(n=>n.hash.split('/')[1])),
      ['binding','serpent-cast','hel-realm','wolf-chains','thin-ribbon','tyr-pledge']);
    await reader.locator('.bk-scenes [href="#events/tyr-pledge"]').click();
    await reader.locator('.eventDetail [data-event=tyr-pledge]').click();
    await reader.locator('#viewer .painting').waitFor();
    await reader.keyboard.press('Escape');
    await reader.close();
    await p.locator('#openAtlas').click();
    await p.reload();
    await p.locator('a.feature').waitFor();
    assert.equal(await p.locator('.dailyFact').count(), 0);
    await p.screenshot({ path: shots + '/home.png' });
    console.log(
      await p.evaluate(() => [
        DATA.length,
        PAIRS.length,
        CHAPTERS.length,
        allFacts().length,
        studyStats(),
        trainingCount(),
        ranked('Тир')
          .map(([e]) => e.name)
          .slice(0, 4),
      ]),
    );
    for (let width of [320, 390, 1100]) {
      await p.setViewportSize({ width, height: 820 });
      for (const page of [
        'home',
        'people',
        'person/odin',
        'person/loki/links',
        'person/thor/family',
        'person/asgard/links',
        'person/gleipnir',
        'tree/worlds/midgard',
        'books',
        'books/g16',
        'facts',
        'facts/pairs',
        'study',
        'study/daily',
        'study/routes',
        'study/stats',
        'tree',
        'tree/family/loki',
        'tree/branches',
        'tree/graph',
        'tree/path',
        'tree/close/odin',
        'saved/history',
        'events',
        'more',
        'person/odin/books',
        'settings',
        'saved',
      ]) {
        await p.evaluate((s) => go(...s.split('/')), page);
        await p.waitForTimeout(100);
        let [excess, len] = await p.evaluate(() => [
          document.documentElement.scrollWidth - innerWidth,
          document.querySelector('main').innerText.length,
        ]);
        assert(excess <= 1 && len >= 5, [page, width, excess, len].join(' '));
        if (page === 'person/gleipnir') {
          assert(await p.locator('#articleRelations [href="#person/fenrir"]').count());
          if (width === 390) await p.screenshot({ path: shots + '/gleipnir-test.png' });
        }
        if (page === 'person/loki/links') {
          for (const id of ['fenrir','hel','jormungandr','narvi','sleipnir'])
            assert.equal(await p.locator('#articleRelations [href="#person/' + id + '"]').count(),1);
        }
        if (page === 'person/thor/family') {
          assert.equal(await p.locator('#cardPedigree').count(),0);
          assert((await p.locator('#articleRelations a').count()) >= 5);
          assert.equal(await p.locator('#articleRelations [href="#person/ullr"] small').textContent(),'Пасынок');
          assert.equal(await p.locator('.articleMap[href="#tree/great/thor"]').count(),1);
        }
        if (page === 'tree/graph') {
          await p.locator('.gtFind input').fill('Сигурд');
          await p.locator('.gtFind [data-branch=volsung]').click();
          await p.locator('[data-expand]').click();
          await p.locator('.gtMap aside [data-who=sigurd]').waitFor();
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          if (width === 390) await p.screenshot({path:shots + '/forest-test.png'});
        }
        if (page === 'tree/worlds/midgard') {
          if (await p.locator('#worldInfo .worldGroup:not([open])').count())
            await p.locator('#worldInfo .toggleGroups').click();
          assert((await p.locator('#worldInfo .worldGroup[open]').count()) > 5);
          if (width === 390) await p.screenshot({ path: shots + '/world-test.png' });
        }
        if (page === 'person/asgard/links') {
          if (width === 390) await p.screenshot({ path: shots + '/asgard-test.png' });
          assert.equal(await p.locator('#articleRelations [href="#person/odin"]').count(), 1);
        }
        if (width === 390 && ['home', 'study', 'books', 'tree', 'person/odin'].includes(page))
          await p.screenshot({ path: shots + '/mobile' + page.split('/')[0] + '.png' });
      }
    }
    const complaints = await p.evaluate(() => {
      let errors = [];
      for (let scope of ['all', 'g', 's']) {
        S.scope = scope;
        const fam = kinship();
        for (const e of entities()) {
          const edges = relations(e.id, true, fam),
            area = document.createElement('div');
          area.innerHTML = e.world === e.id ? worldGroups(e.id, edges) : articleLinks(e).close;
          const titles = [...area.querySelectorAll('h3,summary')].map((x) => x.firstChild.textContent.trim());
          if (new Set(titles).size !== titles.length) errors.push([e.id, 'duplicate heading']);
          for (const row of area.querySelectorAll('.chips, .articleLinks')) {
            const links = Array.from(row.querySelectorAll('a'), (a) => a.hash);
            if (new Set(links).size !== links.length) errors.push([e.id, 'duplicate link']);
          }
        }
      }
      S.scope = 'all';
      return errors;
    });
    assert.deepEqual(complaints, []);
    await p.goto(p.url().split('#')[0] + '#home');
    await p.locator('#query').click();
    await p.locator('#sheet input').fill('Мйольнир');
    await p.locator('#sheet a[href="#person/mjolnir"]').click();
    await p.locator('[data-list="stars"]').click();
    await p.evaluate(() => { setScope('s'); return render(); });
    assert.equal(await p.locator('main h1').innerText(), 'Мйольнир');
    await p.evaluate(() => { setScope('all'); return render(); });
    await p.evaluate(() => go('more'));
    await p.locator('.more-groups [href="#books"]').click();
    await p.locator('.bk-cover[href="#books/g"]').click();
    await p.locator('[data-book-action="read:g16"]').click();
    await p.locator('#nav [href="#more"]').click();
    await p.locator('[href="#settings"]').click();
    await p.locator('[name=safe]').check();
    assert(await p.evaluate(() => allFacts().every((f) => f.c.id === 'g16')));
    await p.context().setOffline(true);
    await p.reload();
    await p.waitForSelector('#dump');
    assert(await p.evaluate(() => S.stars.includes('mjolnir') && S.safe === 2 && S.read.includes('g16')));
    await p.evaluate(() => {
      Object.assign(S, { sceneStars: ['g16'], eventStars: ['binding'], bookmarks: ['g16:42'] });
      save();
    });
    const download = p.waitForEvent('download');
    await p.locator('#dump').click();
    const saved = JSON.parse(fs.readFileSync(await (await download).path(), 'utf8'));
    assert.equal(saved.data.safe, 2);
    assert(!JSON.stringify(saved).includes('OPS/ch1-'));
    await p.locator('[name=safe]').uncheck();
    p.once('dialog', (d) => d.accept());
    await Promise.all([
      p.waitForEvent('load'),
      p.locator('#restore').setInputFiles({
        name: 'yggtree.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(saved)),
      }),
    ]);
    await p.locator('[name=safe]:checked').waitFor();
    assert(await p.evaluate(() => S.sceneStars.includes('g16') && S.eventStars.includes('binding') &&
      S.trail.includes('person/mjolnir') && S.bookmarks.includes('g16:42')));
    const legacy = { ...saved.data };
    for (const key of ['trail', 'eventStars', 'sceneStars']) delete legacy[key];
    delete legacy.appearance;
    delete legacy.positions;
    p.once('dialog', d => d.accept());
    await Promise.all([
      p.waitForEvent('load'),
      p.locator('#restore').setInputFiles({
        name: 'legacy.json', mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({ yggtree: 1, data: legacy })),
      }),
    ]);
    assert(await p.evaluate(() => S.stars.includes('mjolnir') && S.read.includes('g16') && S.safe === 2 && S.bookmarks.includes('g16:42') && !S.sceneStars.length && S.trail.includes('person/mjolnir')));
    await p.locator('[name=safe]').uncheck();
    await p.locator('#nav [href="#more"]').click();
    await p.locator('#root [href="#study"]').click();
    await p.getByText('Начать · 10', { exact: true }).click();
    await p.getByText('Не помню', { exact: true }).click();
    await p.getByText('Далее', { exact: true }).click();
    assert.equal(await p.evaluate(() => studyStats().due), 1);
    await p.evaluate(() => go('settings'));
    await p.selectOption('[name=theme]', 'dark');
    await p.locator('#nav a[href="#tree"]').click();
    await compareOnTree(p, 'odin', 'fenrir', ['foes']);
    await p.locator('.gtPath [data-who=fenrir]').waitFor();
    await p.locator('#nav [href="#more"]').click();
    if (!await p.locator('.more-groups').count()) await p.locator('#nav [href="#more"]').click();
    await p.locator('#root [href="#facts"]').click();
    assert.equal(await p.locator('#shuffle').count(),0);
    await p.locator('#factQuery').fill('Тор');
    assert(await p.locator('#cards article').count());
    await p.evaluate(() => go('more'));
    await p.locator('.more-groups [href="#books"]').click();
    const files = fs.readdirSync('.').filter((n) => n.endsWith('.epub'));
    if (files.length === 2) {
      for (const id of ['s','g']) {
        await p.evaluate(id => go('books', id), id);
        await p.locator('.bk-import input').setInputFiles(files.find(f => (/Svetlanov/i.test(f) ? 's' : 'g') === id));
        await p.locator('.bk-notice').filter({hasText:'Книга подключена'}).waitFor();
      }
      await p.reload();
      await p.waitForSelector('[data-book-action="remove:g"]');
      await p.locator('.bk input[type=search]').fill('Фенрир');
      await p.locator('.bk-results .bk-link').first().click();
      await p.locator('.bk-focus').waitFor();
    }

    await p.evaluate(() => go('study', 'routes'));
    await p.locator('[href="#study/route-0"]').click();
    p.once('dialog', d => d.accept());
    await p.getByText('Начать · 10', { exact: true }).click();
    for (let i = 0; i < 10; i++) {
      await p.getByText('Не помню', { exact: true }).click();
      await p.getByText(i === 9 ? 'Итоги' : 'Далее', { exact: true }).click();
    }
    await p.getByText('Верно · 0 из 10', { exact:true }).waitFor();
    await p.reload();
    assert(await p.evaluate(() => S.study.round.done && S.study.round.keys.length === 10 &&
      S.study.round.keys.every(k => S.study.cards[k].miss && S.study.cards[k].stage === 0)));
    await p.getByText('Завершить', { exact:true }).click();
    await p.getByText('Прогресс', { exact:true }).click();
    await p.getByText(/Освоено · 0 из/).waitFor();
    await p.getByText('Слабые темы', { exact:true }).waitFor();
    await p.setViewportSize({ width: 320, height: 780 });
    await p.evaluate(() => go('settings'));
    await p.selectOption('[name=theme]', 'dark');
    await p.selectOption('[name=size]', 'extra');
    await p.locator('#appearance summary').click();
    await p.selectOption('[name=motion]', 'off');
    await p.reload();
    await p.locator('html.dark[data-size=extra][data-motion=off]').waitFor();
    await p.evaluate(() => go('offline'));
    await p.getByText('Атлас готов к работе офлайн').waitFor();
    await p.evaluate(() => document.fonts.ready);
    assert(await p.evaluate(() => document.fonts.check('16px Literata', 'Один')));
    await p.evaluate(() => go('people','characters'));
    await p.locator('[data-view]').waitFor();
    if (await p.locator('[data-view=gallery]').count()) await p.locator('[data-view=gallery]').click();
    await p.reload();
    await p.locator('[data-layout=gallery] .entry').first().click();
    await p.locator('.profile .portraitZoom').click();
    await p.locator('#viewer .stage .print').waitFor();
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.locator('#counter').innerText(), '');
    await p.locator('[data-plus]').click();
    assert.equal(await p.locator('[data-reset]').innerText(), '140%');
    await p.locator('#favorite button').click();
    await p.keyboard.press('Escape');
    await p.locator('#viewer[open]').waitFor({state:'detached'});
    assert.equal(await p.locator('#root .star').getAttribute('aria-pressed'), 'true');
    await p.evaluate(() => go('gallery','portraits'));
    await p.locator('#focusMode').click();
    assert(!(await p.locator('#nav').isVisible()));
    await p.keyboard.press('Escape');
    assert(await p.locator('#nav').isVisible());
    await p.evaluate(() => go('tree', 'worlds', 'midgard'));
    await p.locator('.mapControls button').last().click();
    assert(await p.locator('.mapFrame').evaluate((el) => Number(el.dataset.scale) > 1));
    await p.locator('.mapControls button').nth(1).click();
    await p.evaluate(() => go('tree', 'graph'));
    await p.locator('.gtFind input').fill('Роды');
    assert(await p.locator('.gtFind [data-branch]').count() > 10);
    await p.locator('.gtFind [data-branch=odin]').click();
    await p.locator('[data-expand]').click();
    assert(await p.locator('.gtMap aside [data-who]').count() > 5);
    assert(await p.locator('.gtNode:not([hidden])').evaluateAll(nodes =>
      nodes.every(el => el.offsetLeft > 0 && el.offsetTop > 0 &&
        el.offsetLeft < el.parentElement.offsetWidth && el.offsetTop < el.parentElement.offsetHeight)));
    for (const page of [
      'home',
      'people',
      'books/g33',
      'events',
      'tree/worlds/asgard',
      'settings',
      'study',
    ]) {
      await p.evaluate((path) => go(...path.split('/')), page);
      await p.waitForURL('**/#' + page);
      await p.waitForFunction((path) => document.documentElement.dataset.page === path.split('/')[0], page);
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), page);
    }
    await p.evaluate(() => go('tree', 'time'));
    await p.waitForURL('**/#books');
    await p.locator('.bk-cover[href="#books/g"]').click();
    assert.equal(await p.locator('.bk-entry').count(), 18);
    await p.locator('.bk-entry [href="#books/g32"]').click();
    await p.locator('.bk-scenes .scene[href="#events/fishing"]').waitFor();
    await p.evaluate(() => go('gallery','events'));
    await p.locator('.atlasGrid .scene').first().waitFor();
    const scenes = await p.locator('.atlasGrid .scene').evaluateAll(async elements => {
      const ids = new Set(elements.map(el => el.dataset.scene));
      const urls = new Set(elements.map(el => getComputedStyle(el.querySelector('.painting')).backgroundImage));
      for (const url of urls) {
        const image = new Image();
        image.src = url.slice(5, -2);
        await image.decode();
      }
      return ids.size;
    });
    assert.equal(scenes, await p.evaluate(() => eventCatalog.length));
    const pictures = await p.locator('.atlasGrid .painting').evaluateAll(async (plates) => {
      const urls = new Set(plates.map((el) => el.style.backgroundImage).filter((url) => url.includes('/scene-')));
      return Promise.all([...urls].map(async (url) => {
        const img = new Image();
        img.src = url.slice(5, -2);
        await img.decode();
        return [img.naturalWidth, img.naturalHeight];
      }));
    });
    assert.equal(pictures.length, 10);
    for (const size of pictures) assert.deepEqual(size, [1440, 960]);
    await p.goBack();
    await p.locator('.bk-scenes .scene[href="#events/fishing"]').click();
    await p.waitForURL('**/#events/fishing');
    assert.equal(await p.locator('#viewer[open]').count(), 0);
    await p.locator('.eventDetail .scene[data-image=fishing]').click();
    await p.locator('#viewer .painting').waitFor();
    assert.equal(await p.locator('#pictureTitle').innerText(), 'Тор и Мировой змей');
    await p.keyboard.press('Escape');
    assert.deepEqual(errors, []);
    console.log(
      'Navigation, layouts, search, edition, strict filter, saved data, offline reload and adaptive review OK',
    );
  } finally {
    server.close();
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

async function testMenuSwitch(browser, url) {
  const p = await browser.newPage({ viewport: { width: 390, height: 820 } });
  // A small mouse movement inside the same tab should still activate it.
  async function clickWithMovement(link) {
    const { x, y, width, height } = await link.boundingBox();
    await p.mouse.move(x + width / 2, y + height / 2);
    await p.mouse.down();
    await p.mouse.move(x + width / 2 + 6, y + height / 2, { steps: 4 });
    await p.mouse.up();
  }
  await p.goto(url + '#events');
  await p.evaluate(() => document.fonts.ready);
  const more = p.locator('#nav a[href="#more"]');
  await more.hover();
  assert.deepEqual(await p.locator('#nav a').evaluateAll(links =>
    links.filter(a => getComputedStyle(a).backgroundImage !== 'none').map(a => a.hash)
  ), ['#events']);
  await clickWithMovement(more);
  await p.locator('#nav a[href="#more"][aria-current]').waitFor({ timeout: 2000 });
  await p.locator('#nav a[href="#tree"]').click();
  await p.locator('.gtPort').waitFor({ timeout: 2000 });
  const tab = p.locator('#nav a[href="#home"]');
  await clickWithMovement(tab);
  await p.locator('#query').waitFor({ timeout: 2000 });
  assert.equal(await tab.getAttribute('aria-current'),'page');
  await p.close();
}

async function testTouchMenu(browser, url) {
  const p = await browser.newPage({ viewport: { width: 390, height: 820 }, hasTouch: true, isMobile: true });
  const touch = await p.context().newCDPSession(p);
  await p.goto(url + '#tree');
  await p.evaluate(() => document.fonts.ready);
  async function slide(selector, dx, dy) {
    const box = await p.locator(selector).boundingBox();
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    for (const [type, touchPoints] of [
      ['touchStart', [{ x, y }]],
      ['touchMove', [{ x: x + dx, y: y + dy }]],
      ['touchEnd', []],
    ]) await touch.send('Input.dispatchTouchEvent', { type, touchPoints });
  }
  const events = '#nav a[href="#events"]';
  const atlas = '#nav a[href="#home"]';
  await slide(events, 16, 0);
  await p.locator(events + '[aria-current]').waitFor({ timeout: 2000 });
  await p.locator('#nav a[href="#tree"]').tap();
  await p.locator('.gtPort').waitFor({ timeout: 2000 });
  await slide(atlas, 30, 0);
  await slide(atlas, 0, -50);
  await p.waitForTimeout(150);
  assert.equal(new URL(p.url()).hash, '#tree');
  await p.evaluate(() => window.scrollTo(0, 0));
  await slide(atlas, 16, 0);
  await p.locator(atlas + '[aria-current]').waitFor({ timeout: 2000 });
  await p.close();
}

async function compareOnTree(p, first, second, layers = []) {
  await p.evaluate(id => go('tree','path',id), first);
  if (layers.length) {
    await p.locator('.gtLayers summary').click();
    await p.locator('.gtAll input').check();
    await p.locator('.gtAll input').uncheck();
    for (const kind of layers) await p.locator('.gtLegend [value=' + kind + ']').check();
    await p.locator('.gtLayers summary').click();
  }
  await p.locator('.gtFind input').fill(await p.evaluate(id => nameOf(db[id]), second));
  await p.locator('.gtFind [data-who=' + second + ']').click();
}

async function testPedigree(browser, url, errors) {
  const p = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(url);
  const touch = await p.context().newCDPSession(p);
  async function gesture(points) {
    for (const [i, coords] of points.entries()) {
      await touch.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: coords.map(([x, y], id) => ({ x, y, id })),
      });
      await p.waitForTimeout(35);
    }
    await p.waitForTimeout(120);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await p.waitForTimeout(100);
  }
  const swipe = (x, y, dy) => gesture([0, .3, .7, 1].map(k => [[x, y + dy * k]]));
  await p.evaluate(() => {
    S.safe = 2;
    S.read = [];
    go('tree', 'great');
  });
  await p.locator('.gtWarning [data-confirm]').waitFor();
  assert.equal(await p.locator('.gtNode').count(), 0);
  await p.locator('.gtWarning [data-confirm]').tap();
  const map = p.locator('.gtPort');
  await map.waitFor();
  const legend = p.locator('.gtLayers summary');
  await legend.tap();
  const parentLayer = p.locator('.gtLegend label:has(input[value="parent"])');
  const lines = p.locator('.gtWorld > svg path');
  // Vertical paths have zero bounding width even when their stroke is visible.
  const visibleLines = () => lines.evaluateAll(paths => paths.filter(el => getComputedStyle(el).display !== 'none').length);
  const beforeToggle = await visibleLines();
  await parentLayer.tap();
  assert(await visibleLines() < beforeToggle);
  await parentLayer.tap();
  assert.equal(await visibleLines(), beforeToggle);
  const allLayers = p.locator('.gtAll input');
  assert(await allLayers.evaluate(box => box.indeterminate));
  await allLayers.tap();
  assert.equal(await visibleLines(), await lines.count());
  await allLayers.tap();
  assert.equal(await visibleLines(), 0);
  await parentLayer.tap();
  assert(await allLayers.evaluate(box => box.indeterminate));
  await legend.tap();
  await map.evaluate(el => el.scrollIntoView({block:'center'}));
  assert.equal(await p.locator('.gtNode:not([hidden])').count(), await p.evaluate(() =>
    DATA.filter(e => ['Боги','Великаны','Существа','Герои'].includes(e.kind)).length));
  const scale = () => p.locator('.gtWorld').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a);
  const startScale = await scale();
  const treeTitle = p.locator('.gtTitle');
  assert(await treeTitle.isVisible());
  const titleBox = await treeTitle.boundingBox();
  assert(titleBox.y + titleBox.height <= (await p.locator('.gtWorld').boundingBox()).y + 1);
  const rect = await map.boundingBox(), y = rect.y + rect.height / 2;
  await gesture([30, 55, 80, 110].map(d => [[180-d,y],[180+d,y]]));
  assert(await scale() > startScale * 2);
  assert(await treeTitle.isHidden());
  for (let i = 0; i < 6; i++) await map.press('+');
  assert.equal(await scale(), 1);
  assert(await p.locator('.gtZoom button').last().isDisabled());
  await map.press('Home');
  assert.equal(await scale(), startScale);
  assert(await treeTitle.isVisible());
  const treeInput = p.locator('.gtFind input');
  await treeInput.press('Enter');
  assert.equal(await p.locator('.gtNode.chosen').count(), 0);
  await treeInput.fill('Тор');
  await treeInput.press('Escape');
  await treeInput.press('Enter');
  assert.equal(await p.locator('.gtNode.chosen').count(), 0);
  await p.locator('.gtFind input').fill('Локи');
  await p.locator('.gtFind input').press('Enter');
  const personalLines = await visibleLines();
  assert(personalLines > 0 && personalLines < beforeToggle);
  assert.equal(await p.locator('.gtNode.dim[data-who=thor]').count(), 1);
  await p.locator('.gtZoom button').first().tap();
  assert.equal(await visibleLines(), personalLines);
  await p.getByRole('button', {name:'Вписать связи'}).tap();
  await legend.tap();
  await allLayers.tap();
  await legend.tap();
  await p.waitForTimeout(350);
  assert(await visibleLines() > personalLines);
  assert.equal(await p.locator('.gtNode.chosen').getAttribute('data-who'), 'loki');
  const withinMap = await map.evaluate(el => {
    const r = el.getBoundingClientRect();
    return [...el.querySelectorAll('.gtNode:not([hidden], .dim)')].every(node => {
      const b = node.getBoundingClientRect();
      return b.left >= r.left && b.right <= r.right && b.top >= r.top && b.bottom <= r.bottom;
    });
  });
  assert(withinMap);
  await p.locator('.gtFocus button').first().tap();
  await p.locator('.gtMap aside [data-who=fenrir]').first().tap();
  assert.equal(await p.locator('.gtNode.chosen').getAttribute('data-who'), 'fenrir');
  await p.locator('.gtClose').tap();
  assert.equal(await p.locator('.gtNode.dim').count(), 0);
  assert.equal(await p.evaluate(() => S.safe), 2);
  await p.evaluate(() => { S.safe = 0; });
  for (const id of ['njord','odin']) {
    await p.evaluate(id => go('tree','family',id), id);
    await p.locator('.gtNode.chosen[data-who=' + id + ']').waitFor();
    await map.evaluate(el => el.scrollIntoView({block:'center'}));
    const box = await map.boundingBox();
    const transform = () => p.locator('.gtWorld').evaluate(el => el.style.transform);
    const before = await transform();
    await swipe(180, box.y + 110, 75);
    assert.notEqual(await transform(), before);
  }
  for (const scope of ['all','g','s']) {
    await p.evaluate(scope => { Object.assign(S,{scope,safe:2,read:[]}); render(); }, scope);
    assert.equal(await p.locator('.gtNode').count(),0);
    await p.locator('.gtWarning [data-confirm]').click();
    assert(await p.locator('.gtNode').evaluateAll(nodes => nodes.every(n =>
      S.scope === 'all' || refs(db[n.dataset.who]).some(r => inBook(chap[r.id])))));
    assert.equal(await p.locator('.gtMap aside a[href^="#person/"]').count(),0);
  }
  await p.evaluate(() => { Object.assign(S,{safe:0,scope:'all'}); render(); });
  await p.locator('.gtMap aside a[href="#person/odin"]').click();
  await p.evaluate(() => { S.safe = 2; S.read = []; render(); });
  await p.goBack();
  await p.waitForURL('**/#tree/great/odin');
  await p.locator('.gtWarning').waitFor();
  assert.equal(await p.locator('.gtNode').count(), 0);
  await p.close();
}

async function testInterface(browser, url, errors) {
  const p = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  p.setDefaultTimeout(5000);
  p.on('pageerror', e => errors.push(e.message));
  const nav = async key => {
    await p.locator('#nav [href="#' + key + '"]').click();
    await p.locator('#nav [href="#' + key + '"][aria-current]').waitFor();
  };
  const more = async key => {
    await nav('more');
    if (new URL(p.url()).hash === '#' + key) return;
    if (new URL(p.url()).hash !== '#more') await nav('more');
    await p.locator('#root [href="#' + key + '"]').click();
    await p.waitForFunction(k => document.documentElement.dataset.page === k, key);
  };
  await p.goto(url);
  await p.locator('#openAtlas').click();
  assert.deepEqual(await p.locator('#nav a').allTextContents(), ['Атлас', 'Древо', 'События', 'Ещё']);
  const daily = await p.locator('a.feature').getAttribute('href');
  await p.locator('.feature .scene').click();
  await p.waitForURL('**/' + daily);
  await p.goBack();
  await p.locator('a.feature').waitFor();
  const progress = await p.evaluate(() => {
    const record = { stage: 4, hits: 3, tries: 4, due: 1, history: [[1, 2, false]] };
    S.study.cards = { 'h.odin': record, 'b.odin': record };
    const stats = studyStats();
    save();
    return [stats, S.study];
  });
  await p.reload();
  await p.locator('.feature').waitFor();
  assert(!('rank' in progress[0] || 'streak' in progress[0]));
  assert.doesNotMatch(await p.locator('main').innerText(), /Серия дней|Тренировка дня/);
  await p.locator('.atlasTiles [href="#people/worlds"]').click();
  await p.locator('[href="#tree/worlds"]').click();
  await p.locator('.mapFrame').waitFor();
  assert.equal(await p.locator('progress, .discovered').count(), 0);
  await p.locator('.mapControls button').last().click();
  await nav('events');
  await nav('home');
  assert(await p.locator('.mapFrame').evaluate(el => Number(el.dataset.scale) > 1));
  await nav('home');
  await p.locator('.atlasTiles [href="#people/characters"]').click();
  await p.locator('[data-view=list]').click();
  await p.locator('[data-kind="Боги"]').click();
  const search = p.locator('#query');
  await search.fill('абракадабра');
  assert.equal(await p.locator('.entry').count(), 0);
  await search.fill('Один');
  assert.equal(await p.locator('.entry').count(), 1);
  await p.locator('.entry').click();
  await p.locator('.profile').waitFor();
  assert.equal(await p.locator('.turn, .learned, .masteryLabel').count(), 0);
  assert.deepEqual(await p.evaluate(() => [studyStats(), S.study]), progress);
  assert.equal(await p.locator('.profile [href="#tree/great/odin"]').count(), 1);
  await p.locator('#pageBack').click();
  assert.equal(await search.inputValue(), 'Один');
  assert(await p.locator('.entry').evaluate(a => document.activeElement === a));
  await search.fill('р');
  const ids = await p.locator('.entry').evaluateAll(rows => rows.map(a => a.hash));
  assert(ids.length > 2);
  await p.locator('.entry').first().click();
  await p.locator('.profile .portraitZoom').waitFor();
  const session = await p.context().newCDPSession(p);
  const box = await p.locator('.portraitZoom').boundingBox();
  for (const [type, x] of [['touchStart', box.x+box.width-10], ['touchMove', box.x+5], ['touchEnd', 0]])
    await session.send('Input.dispatchTouchEvent', {
      type, touchPoints: x ? [{ x, y: box.y + 40 }] : [],
    });
  assert.equal(new URL(p.url()).hash,ids[0]);
  await p.locator('.portraitZoom').click();
  assert.equal(await p.locator('#counter').innerText(), '');
  await p.keyboard.press('Escape');
  await p.locator('#viewer[open]').waitFor({state:'detached'});
  await p.evaluate(() => {setScope('s'); return render();});
  assert.equal(await p.locator('.turn').count(),0);
  await p.evaluate(() => {setScope('all'); return render();});
  await p.locator('#pageBack').click();
  await nav('events');
  await nav('home');
  assert.equal(await search.inputValue(), 'р');
  assert.equal(await p.locator('[data-kind].active').innerText(), 'Боги');
  assert.equal(await p.locator('#results').getAttribute('data-layout'), 'list');
  await more('facts');
  await p.locator('#loadFacts').click();
  assert.equal(await p.locator('#cards article').count(), 48);
  await nav('home');
  await more('facts');
  assert.equal(await p.locator('#cards article').count(), 48);
  await p.locator('#topic').selectOption('g16');
  await p.locator('#cards article a').first().click();
  await p.locator('.bk-summary').waitFor();
  await p.goBack();
  assert.equal(await p.locator('#topic').inputValue(), 'g16');
  await nav('events');
  await more('facts');
  assert.equal(await p.locator('#topic').inputValue(), 'g16');
  await more('books');
  await p.locator('.bk-cover[href="#books/s"]').click();
  const chapter = p.locator('.bk-entry a[href="#books/s35"]');
  await chapter.evaluate(b => b.scrollIntoView({ block: 'center' }));
  const y = await p.evaluate(() => scrollY);
  await chapter.click();
  await p.locator('.bk-summary').waitFor();
  await p.goBack();
  await chapter.waitFor();
  assert(y > 0 && Math.abs(y - await p.evaluate(() => scrollY)) < 3);
  assert(await chapter.evaluate(b => b === document.activeElement));
  await p.reload();
  await chapter.waitFor();
  await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => scrollY > 0);
  const after = await p.evaluate(() => [scrollY, history.state.scroll]);
  assert(Math.abs(y - after[0]) < 3, [y, ...after].join(' '));
  for (const tab of ['stories', 'refs']) {
    await p.evaluate(tab => go('person', 'odin', tab), tab);
    await p.waitForURL('**/#person/odin/' + tab);
    await p.locator(tab === 'stories' ? '#articleStories a' : '#articleSources[open] .chip').first().waitFor();
    assert(await p.locator('#articleSources a[href^="#books/"].chip').count());
  }
  await p.locator('#articleSources a.chip').first().click();
  await p.locator('.bk-import').waitFor();
  assert.equal(await p.locator('.bk-focus').count(), 0);
  const failures = await p.evaluate(() => {
    const bad = [];
    for (const scope of ['all', 's', 'g']) for (const safe of [0, 1, 2]) for (const read of [[], ['g16', 's8']]) {
      Object.assign(S, { scope, safe, read });
      home();
      const scenes = [...root.querySelectorAll('.scene')];
      const available = CHAPTERS.filter(visible);
      if (scenes.length !== Number(available.some(c => visuals.scene(c)))) bad.push('home');
      for (const b of scenes) {
        const id = b.closest('a')?.hash.split('/')[1];
        const picture = eventCatalog.find(e => e.id === id);
        if (!picture?.versions.some(v => available.some(c => c.id === v.chapter)) ||
            b.closest('a').querySelector('b').textContent !== availableEvent(picture).title) bad.push('scene');
      }
      drawStories();
      if (root.querySelectorAll('.storyCard').length !== availableStories().length) bad.push('events');
      person('odin', 'refs');
      if ([...root.querySelectorAll('article .chip')].some(a => !visible(chap[a.hash.split('/')[1]]))) bad.push('refs');
    }
    return bad;
  });
  assert.deepEqual(failures, []);
  await p.close();
}

async function testDiscovery(browser, url, errors, shots) {
  const p = await browser.newPage({ viewport: { width: 360, height: 800 }, hasTouch: true });
  p.setDefaultTimeout(5000);
  p.on('pageerror', e => { errors.push(e.message); console.error(e); });
  await p.goto(url);
  await p.locator('#openAtlas').click();
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  const route = async hash => {
    await p.evaluate(hash => go(...hash.split('/')), hash);
    await p.waitForURL('**/#' + hash);
    await p.waitForFunction(hash => root.dataset.route === atlasNav.canonical(hash), hash);
  };
  const daily = await p.locator('a.feature').getAttribute('href');
  await p.locator('a.feature').click();
  await p.waitForURL('**/' + daily);
  await p.locator('.eventDetail [data-event="'+daily.split('/')[1]+'"]').click();
  await p.locator('#viewer [data-list="sceneStars"]').click();
  await p.keyboard.press('Escape');
  await p.locator('#viewer[open]').waitFor({state:'hidden'});
  await p.goBack();
  await p.locator('a.feature').waitFor();
  await p.context().setOffline(true);
  await p.reload();
  await p.keyboard.press('/');
  const input = p.locator('#sheet input');
  assert.equal(await p.locator('[data-clue]').count(), 6);
  for (const [q, id] of [
    ['восьминогий конь', 'sleipnir'], ['бог грома', 'thor'], ['страж моста', 'heimdall'],
    ['мировая змея', 'jormungandr'], ['волк сын Локи', 'fenrir'], ['молот', 'mjolnir'], ['Тир', 'tyr'],
  ]) {
    await input.fill(q);
    assert.equal(await p.locator('#sheet .entry').first().getAttribute('href'), '#person/' + id, q);
  }
  await p.evaluate(async () => {
    const original = window.searchBooks;
    let release;
    window.searchBooks = value => value === 'Локи' ? new Promise(resolve => { release = resolve; }) : original(value);
    const out = $('#sheet section');
    const old = searchAtlas(out, 'Локи');
    await searchAtlas(out, 'Один');
    release([]);
    await old;
    window.searchBooks = original;
  });
  assert.equal(await p.locator('#sheet .entry').first().getAttribute('href'), '#person/odin');
  await input.fill('Тор');
  assert((await p.locator('#sheet summary').first().innerText()).includes('Точное'));
  assert((await p.locator('#sheet').innerText()).includes('Связанные'));
  assert(await p.locator('#sheet .searchGroup').filter({ hasText: 'Факты' }).count());
  assert.equal(await p.locator('#sheet').getByText(/Фрагменты EPUB/).count(), 0);
  assert(await p.locator('#sheet .searchGroup').evaluateAll(gs => gs.every(g => g.querySelectorAll('.bk-link').length <= 6)));
  await p.locator('#sheet .entry').first().evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)));
  await p.screenshot({path: shots + '/search.png'});
  await input.fill('Один');
  const related = p.locator('#sheet details').filter({hasText:'Связанные записи'});
  await related.locator('button').click();
  const hit = related.locator('.entry').nth(8);
  await hit.scrollIntoViewIfNeeded();
  const position = await p.locator('#sheet').evaluate(el => el.scrollTop);
  await hit.click();
  await p.locator('.profile').waitFor();
  await p.goBack();
  await hit.waitFor({timeout:3000});
  assert.equal(await input.inputValue(), 'Один');
  assert(await hit.evaluate(el => document.activeElement === el));
  assert.equal(await p.locator('#sheet').evaluate(el => el.scrollTop), position);
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  await p.locator('#query').click();
  await input.fill('Тор');
  const facts = p.locator('#sheet .searchGroup').filter({ hasText: 'Факты' });
  await facts.locator('button').click();
  await facts.locator('.bk-link').nth(7).click();
  await p.locator('.bk-import').waitFor();
  await p.goBack();
  await facts.locator('.bk-link').nth(7).waitFor();
  assert(await facts.locator('.bk-link').nth(7).evaluate(el => document.activeElement === el));
  await p.evaluate(() => go('tree','close','odin'));
  await p.waitForURL('**/#tree/great/odin');
  await p.locator('.gtNode.chosen[data-who=odin]').waitFor();
  assert.equal(await p.locator('.gtLegend input[value]:checked').count(), 3);
  await p.locator('.gtLayers summary').click();
  await p.locator('.gtLegend [value=foes]').check();
  await p.locator('.gtLayers summary').click();
  await p.locator('.gtMap aside [data-who=fenrir]').first().waitFor();
  await p.screenshot({path: shots + '/near.png'});
  await p.locator('.gtMap aside [data-who=thor]').first().press('Enter');
  await p.locator('.gtNode.chosen[data-who=thor]').waitFor();
  assert(await p.locator('.gtLegend [value=foes]').isChecked());
  await compareOnTree(p,'thor','baldr');
  assert(await p.locator('.gtMap aside details [data-who=odin]').count());
  assert(await p.locator('.gtPath a[href^="#books/"]').count());
  await compareOnTree(p,'thor','mjolnir',['objects']);
  assert.equal(await p.locator('.gtPath li').count(), 1);
  await compareOnTree(p,'hrungnir','mokkurkalfi',['allies']);
  assert.equal(await p.locator('.gtPath a[href="#books/s15/28"]').count(), 1);
  await compareOnTree(p,'thor','asgard',['places']);
  assert.equal(await p.locator('.gtPath li').count(), 1);
  await route('person/loki/links');
  const child = p.locator('#articleRelations [href="#person/fenrir"]').first();
  await child.focus();
  await child.click();
  const top = await p.evaluate(() => scrollY);
  await p.screenshot({path: shots + '/preview.png'});
  await p.goBack();
  assert(await child.evaluate(el => document.activeElement === el));
  assert.equal(await p.evaluate(() => scrollY), top);
  await child.click();
  const touch = await p.context().newCDPSession(p);
  for (const [type, y] of [['touchStart', 510], ['touchMove', 640], ['touchEnd', 0]])
    await touch.send('Input.dispatchTouchEvent', {type, touchPoints: y ? [{x: 150, y}] : []});
  await p.locator('#sheet').waitFor({state:'detached'});
  await child.click();
  await p.locator('#sheet .primary').click();
  await p.locator('#pageBack').click();
  await p.locator('#sheet .primary').waitFor();
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  await child.waitFor();
  assert(await child.evaluate(el => document.activeElement === el));
  await route('tree/worlds/asgard');
  await route('books/g16/42');
  await p.locator('[data-book-action^="mark:"]').click();
  await route('saved');
  assert(await p.locator('#root .scene').count());
  assert(await p.locator('#root a[href="#books/g16/42"]').count());
  await route('saved/history');
  assert(await p.locator('#root a[href="#tree/worlds/asgard"]').count());
  const before = await p.evaluate(() => JSON.stringify([S.read,S.study,S.stars,S.bookmarks,S.sceneStars,S.positions]));
  p.once('dialog', d => d.accept());
  await p.locator('#clearTrail').click();
  assert(await p.evaluate(() => !S.trail.length && !S.recent.length));
  assert.equal(await p.evaluate(() => JSON.stringify([S.read,S.study,S.stars,S.bookmarks,S.sceneStars,S.positions])), before);
  const bad = await p.evaluate(() => {
    const bad = [];
    for (const scope of ['all','g','s']) for (const safe of [0,1,2]) for (const read of [[],['g16','s8']]) {
      Object.assign(S, { scope, safe, read });
      const index = kinship(!!safe);
      if (allowedClues().some(([id,,[c]]) => !eligible(db[id]) || !visible(chap[c]))) bad.push('clue');
      for (const e of entities()) for (const [,i,refs] of selectedEdges(e.id,index,Object.keys(layers)))
        if (!eligible(db[i]) || !refs.length || refs.some(([c]) => !visible(chap[c]))) bad.push(e.id);
      savedPage();
      if (!visible(chap.g16) && root.querySelector('[href="#books/g16/42"]')) bad.push('hidden');
    }
    return bad;
  });
  assert.deepEqual(bad, []);
  await p.evaluate(() => {Object.assign(S,{scope:'g',safe:2,read:['g16']});save();});
  await route('tree/path/fenrir');
  await p.locator('.gtWarning').waitFor();
  assert.equal(await p.locator('.gtNode, .gtPath').count(), 0);
  await p.locator('#discover').click();
  assert.equal(await p.locator('[data-clue]').filter({hasText:'волк сын Локи'}).count(), 0);
  await input.fill('волк сын Локи');
  assert.equal(await p.locator('#sheet a[href="#person/fenrir"]').count(), 0);
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  await p.evaluate(() => {Object.assign(S,{scope:'s',safe:2,read:['s8']});save();});
  await route('person/fenrir/links');
  await p.locator('#articleRelations [href="#person/loki"]').first().click();
  assert(await p.evaluate(() => !$('#sheet').innerText.includes(db.loki.desc)));
  await p.locator('#sheet button').click();
  await p.locator('#sheet').waitFor({state:'detached'});
  await p.locator('#discover').click();
  assert.equal(await p.locator('[data-clue]').count(), 2);
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  await p.evaluate(() => {Object.assign(S,{scope:'all',safe:0,theme:'dark'});save();paint();});
  await route('people/pairs');
  assert.equal(await p.locator('#results .entry').count(),await p.evaluate(() =>
    new Set(PAIRS.flatMap(([a,b]) => [a,b])).size));
  await route('more'); // Catalogues use local search. Test the global overlay on a screen without a field.
  for (const [width,height] of [[390,830],[780,390],[1100,850]]) {
    await p.setViewportSize({width,height});
    await p.evaluate(() => { document.documentElement.dataset.size='extra'; document.documentElement.dataset.motion='off'; });
    await p.locator('#discover').click();
    await input.fill('Один');
    assert(await p.evaluate(() => $('#sheet').scrollWidth <= $('#sheet').clientWidth && document.documentElement.scrollWidth <= innerWidth));
    await p.keyboard.press('Escape');
    await p.locator('#sheet').waitFor({state:'detached'});
  }
  const files = fs.readdirSync('.').filter(path => path.endsWith('.epub'));
  if (!process.env.YGG_URL && files.length === 2) {
    for (const id of ['s','g']) {
      await route('books/' + id);
      await p.locator('.bk-import input').setInputFiles(files.find(f => (/Svetlanov/i.test(f) ? 's' : 'g') === id));
      await p.locator('.bk-notice').filter({hasText:'Книга подключена'}).waitFor({timeout:20000});
    }
    await route('events/farewell');
    await p.locator('.storySources summary').click();
    await p.locator('.storySources [href="#books/g33/83"]').click();
    await p.waitForURL('**/#books/g33/83');
    await p.locator('.bk-focus').waitFor();
    await route('books');
    await p.locator('#discover').click();
    await input.fill('Мьёлльнир');
    await p.locator('#sheet details').filter({hasText:'Фрагменты EPUB'}).locator('.bk-link').first().click();
    await p.locator('.bk-focus').waitFor();
    const origin = p.url();
    const who = p.locator('[data-book-action^="person:"]').first();
    await who.click();
    await p.locator('#sheet .primary').click();
    await p.locator('#pageBack').click();
    await p.waitForURL(origin);
    await p.locator('#sheet[open]').waitFor();
    await p.keyboard.press('Escape');
    await p.locator('#sheet').waitFor({state:'detached'});
    await p.locator('.bk-focus').waitFor();
    assert(await who.evaluate(el => document.activeElement === el));
    assert(await p.evaluate(() => profile.restore({ yggtree: 1, data: S }).trail.some(x => x.startsWith('books/'))));
  }
  await p.close();
  console.log('Discovery, source filters, previews, layers, collections and local history OK');
}

async function testEvents(browser, url, errors, shots) {
  const p = await browser.newPage({ viewport: {width:360,height:800}, hasTouch:true });
  p.setDefaultTimeout(5000);
  p.on('pageerror', e => { errors.push(e.message); console.error(e); });
  await p.goto(url);
  await p.locator('#openAtlas').click();
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  const route = async hash => {
    await p.evaluate(hash => go(...hash.split('/')), hash);
    await p.waitForFunction(hash => root.dataset.route === atlasNav.canonical(hash),hash);
  };
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    (!$('#viewer').open || $('#viewer').scrollWidth <= $('#viewer').clientWidth));
  await route('events');
  await p.context().setOffline(true);
  await p.reload();
  await p.locator('.storyFeed').waitFor();
  assert.equal(await p.locator('.storyCard').count(),96);
  await p.screenshot({path:shots+'/events.png'});
  const ids = await p.locator('.storyCard.painted').evaluateAll(nodes => nodes.map(a => a.hash.slice(1)));
  for (const hash of ids) {
    await route(hash);
    assert(await fits(),hash);
    assert(await p.locator('.storySources h3').count(),hash);
    const picture = p.locator('.eventDetail .scene').first();
    const label = await picture.getAttribute('aria-label');
    await picture.click();
    assert.equal('Увеличить · '+await p.locator('#pictureTitle').innerText(),label);
    if (hash === 'events/creation') assert.equal(await p.locator('[data-identify]').count(),0);
    await p.keyboard.press('Escape');
  }
  await route('events');
  const fishing = p.locator('.storyFeed [href="#events/fishing/ox-bait"]');
  await fishing.evaluate(a => { a.scrollIntoView({block:'center'}); a.focus(); });
  const position = await p.evaluate(() => scrollY);
  await fishing.press('Enter');
  await p.locator('.eventDetail').waitFor();
  await p.locator('#pageBack').click();
  await fishing.waitFor();
  assert(await fishing.evaluate((el,y) => document.activeElement === el && Math.abs(scrollY-y)<3,position));
  await p.click('#storyFilters');
  await p.selectOption('[name=theme]','journeys');
  await p.click('.storyFilters [type=submit]');
  await p.waitForURL('**/#events/theme/journeys');
  assert.equal(await p.locator('.storyCard').count(),await p.evaluate(() => availableStories().filter(e => e.theme === 'journeys').length));
  await fishing.click();
  await p.locator('.storySeries [aria-label="Следующая сцена"]').click();
  await p.locator('.eventDetail [data-event=fishing]').click();
  const identify = p.locator('[data-identify]');
  await identify.click();
  const mark = p.locator('.mark[aria-label="Тор"]');
  const aligned = () => mark.evaluate(el => {
    const m = el.getBoundingClientRect(), img = el.parentElement.getBoundingClientRect();
    return Math.abs(m.x+m.width/2-img.x-img.width*.23)<1 && Math.abs(m.y+m.height/2-img.y-img.height*.37)<1;
  });
  assert(await aligned());
  await p.locator('[data-plus]').click();
  await p.locator('[data-plus]').click();
  await p.mouse.move(160,330);
  await p.mouse.down();
  await p.mouse.move(240,360,{steps:8});
  await p.mouse.up();
  assert(await aligned());
  await p.locator('[data-reset]').click();
  await mark.click();
  await p.locator('.roleInfo a[href="#person/thor"]').waitFor();
  assert((await p.locator('.roleInfo').innerText()).includes('Тянет лесу'));
  await p.screenshot({path:shots+'/marks.png'});
  await p.keyboard.press('Escape');
  for (const [width,height,theme] of [[360,800,'light'],[390,830,'dark'],[780,390,'light'],[1280,900,'dark']]) {
    await p.setViewportSize({width,height});
    await p.evaluate(theme => {
      S.theme = theme;
      paint();
      Object.assign(document.documentElement.dataset,{size:'extra',motion:'off',theme});
    },theme);
    await route('events');
    assert(await fits());
    await route('events/farewell');
    assert(await fits());
    if (width === 390) await p.screenshot({path:shots+'/farewell.png'});
    await p.locator('.eventDetail .scene').click();
    await identify.click();
    await p.locator('.caption button').first().click();
    if (width === 780) await p.screenshot({path:shots+'/marks-landscape.png'});
    assert(await alignedOdin());
    assert(await p.locator('.roleInfo span').last().evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.bottom <= el.closest('.caption').getBoundingClientRect().bottom+1;
    }));
    assert(await fits());
    await p.keyboard.press('Escape');
  }
  function alignedOdin() {
    return p.locator('.mark').evaluate(el => {
      const m = el.getBoundingClientRect(), img = el.parentElement.getBoundingClientRect();
      return Math.abs(m.x+m.width/2-img.x-img.width*.19)<1 && Math.abs(m.y+m.height/2-img.y-img.height*.31)<1;
    });
  }
  await p.locator('[data-list=eventStars]').click();
  await p.locator('.eventDetail .scene').click();
  await p.locator('#viewer [data-list=sceneStars]').click();
  await p.keyboard.press('Escape');
  await p.locator('.storySources summary').click();
  await p.locator('.storySources [href="#books/g33/83"]').click();
  await p.locator('.bk-import').waitFor();
  await route('books/g33');
  await p.locator('.eventLink [href="#events/farewell"]').first().click();
  await p.locator('.storySources summary').click();
  await p.locator('[href="#facts/g33-6"]').click();
  await p.locator('.eventLink [href="#events/farewell"]').first().click();
  assert.equal(await p.locator('.eventDetail [href^="#study"]').count(),0);
  await route('events/sword');
  await p.locator('.eventDetail [href="#events/ragnarok"]').first().click();
  await p.locator('.eventDetail [href="#events/sword"]').waitFor();
  await compareOnTree(p,'odin','baldr',['events']);
  await p.locator('.gtPath summary').first().click();
  await p.locator('.gtPath [href="#books/g33/83"]').first().waitFor();
  const common = p.locator('.gtMap aside details:has([href="#events/farewell"])');
  await common.locator('summary').click();
  await common.locator('[href="#events/farewell"]').click();
  await p.locator('.eventDetail').waitFor();
  await route('gallery/events');
  await p.locator('[data-image=baldr]').click();
  await p.locator('#viewer [href="#events/farewell"]').click();
  await p.locator('#pageBack').click();
  await p.locator('#viewer[open]').waitFor();
  await p.keyboard.press('Escape');
  await p.locator('#viewer[open]').waitFor({state:'hidden'});
  await p.locator('.atlasGrid').waitFor();
  assert(await p.evaluate(() => document.activeElement.dataset.image === 'baldr'));
  await p.locator('#discover').click();
  await p.locator('#sheet input').fill('Прощание с Бальдром');
  await p.locator('#sheet [href="#events/farewell"]').click();
  await p.locator('.eventDetail').waitFor();
  await p.locator('#discover').click();
  await p.locator('#sheet select').selectOption('s');
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  assert.equal(await p.locator('.storySources h3').count(),1);
  assert.equal(await p.locator('[href^="#books/g33"]').count(),0);
  await p.locator('#discover').click();
  await p.locator('#sheet select').selectOption('all');
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  for (const chapter of ['s19','g33']) {
    await p.evaluate(id => { Object.assign(S,{safe:2,read:[id]}); return render(); }, chapter);
    await p.locator('.eventDetail .scene').click();
    await identify.click();
    await p.locator('.mark').click();
    const role = await p.locator('.roleInfo').innerText();
    assert.equal(role.includes('Гейман'), chapter === 'g33');
    assert.equal(role.includes('Светланов'), chapter === 's19');
    await p.keyboard.press('Escape');
  }
  const bad = await p.evaluate(async () => {
    const bad = [];
    for (const scope of ['all','g','s']) for (const safe of [0,1,2])
      for (const read of [[],['g33'],['s19'],['s19','g33'],['g11'],['s6'],['s21'],['s19','s21'],['g33','s21']]) {
        Object.assign(S,{scope,safe,read});
        const g = visible(chap.g33), s = visible(chap.s19), any = g || s;
        const check = (ok,key) => { if (!ok) bad.push([scope,safe,read,key]); };
        drawStories();
        check(!!$('.storyCard[href="#events/farewell"]') === any,'gallery');
        check(!!$('.storyFeed [href="#events/wisdom"]') === (visible(chap.g11) || visible(chap.s7)),'solo');
        if (safe && read.includes('s6')) check(!root.textContent.includes('источника Урд'),'norns');
        drawStories('farewell');
        check(root.querySelectorAll('.storySources h3').length === Number(g)+Number(s),'accounts');
        check(!!$('.eventDetail [data-image=baldr]') === any,'image');
        check(!!$('.storySources [href="#books/g33"]') === g,'g33');
        check(!!$('.storySources [href="#books/s19"]') === s,'s19');
        check(!!$('.eventDetail [href="#events/net"]') === (s && visible(chap.s21)),'neighbor');
        check(!!sharedEvents('odin','baldr').length === any,'shared');
        for (const tab of ['events','art','history']) {
          savedPage(tab);
          check(!!$('#root [href="#events/farewell"]') === any,tab);
        }
        await searchAtlas(root,'Прощание с Бальдром',[]);
        check(!!$('#root [href="#events/farewell"]') === any,'search');
      }
    return bad;
  });
  assert.deepEqual(bad,[]);
  await p.evaluate(() => { Object.assign(S,{safe:2,scope:'all',read:[]}); save(); });
  await p.reload();
  await p.locator('#root h1').waitFor();
  assert.equal(await p.locator('.eventDetail,.scene').count(),0);
  assert(await p.evaluate(() => S.eventStars.includes('farewell') && S.sceneStars.includes('g33')));
  await p.close();
  console.log('Event gallery, return, marks, comparisons, sources and offline filters OK');
}

async function testAtlas(browser,url,errors,shots) {
  const p = await browser.newPage({viewport:{width:360,height:800},hasTouch:true});
  p.on('pageerror', e => { errors.push(e.message); console.error(e); });
  p.setDefaultTimeout(6000);
  await p.goto(url);
  await p.locator('#openAtlas').click();
  await p.waitForFunction(() => navigator.serviceWorker.controller);
  const route = async hash => {
    await p.evaluate(hash => go(...hash.split('/')), hash);
    await p.waitForFunction(hash => root.dataset.route === atlasNav.canonical(hash),hash);
  };
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    (!$('#viewer').open || $('#viewer').scrollWidth <= $('#viewer').clientWidth));
  const artFiles = await p.evaluate(async () => {
    const ids = ['tree',...separateScenes,...DATA.filter(hasPlate).map(e => e.id)];
    for (const id of ids) {
      const img = new Image();
      img.src = plateFile(id,true);
      await img.decode();
      if (img.naturalWidth < 500) throw Error(id);
    }
    return ids.length;
  });
  assert(artFiles >= 80);
  await route('home');
  await p.locator('#root [href="#gallery"]').tap();
  await p.locator('.atlasGrid .scene[data-image=anvil]').click();
  await p.waitForFunction(() => $('.stage .painting').style.backgroundImage.includes('original-v1-anvil'));
  await p.locator('#viewer .star').click();
  await p.keyboard.press('Escape');
  await p.context().setOffline(true);
  await p.reload();
  await p.locator('.atlasGrid').waitFor();
  for (const kind of ['events','portraits','creatures','items','worlds']) {
    await route('gallery/' + kind);
    assert(await fits(),kind);
    const cards = p.locator('.atlasGrid figure');
    assert(await cards.count() > 5);
    await cards.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => {
      img.loading = 'eager';
      return img.decode();
    })));
    await cards.first().locator('button').first().tap();
    const first = await p.locator('#pictureTitle').innerText();
    await p.keyboard.press('ArrowLeft');
    assert.notEqual(await p.locator('#pictureTitle').innerText(),first);
    await p.locator('#viewer .star').click();
    assert.equal(await cards.last().locator('.star').getAttribute('aria-pressed'),'true');
    await p.locator('[data-plus]').click();
    assert.equal(await p.locator('[data-reset]').innerText(),'140%');
    await p.locator('[data-next]').click();
    assert.equal(await p.locator('#pictureTitle').innerText(),first);
    assert(await fits(),kind);
    await p.keyboard.press('Escape');
  }
  await route('tree/worlds');
  assert.equal(await p.locator('.worldPoint').count(),9);
  await p.locator('.mapFrame').scrollIntoViewIfNeeded();
  await p.screenshot({path:shots+'/atlas-map.png'});
  await p.locator('.worldPoint').first().tap();
  await p.locator('#worldInfo [href^="#person/"]').first().waitFor();
  assert.equal(await p.locator('.mapFrame').getAttribute('data-scale'),'2');
  await p.goBack();
  await p.waitForFunction(() => root.dataset.route === '#tree/worlds');
  await p.locator('.worldList a').last().press('Enter');
  await p.locator('#worldInfo [href="#person/muspelheim"]').first().waitFor();
  await p.goBack();
  await p.waitForFunction(() => root.dataset.route === '#tree/worlds');
  assert(await p.locator('.worldList a').last().evaluate(a => document.activeElement === a));
  for (const id of await p.evaluate(() => Object.keys(worldPoints))) {
    await route('tree/worlds/' + id);
    await p.locator('#worldInfo [href="#person/' + id + '"]').first().click();
    await p.locator('.articleImage [data-plate="' + id + '"]').waitFor();
    assert.equal(await p.locator('.articleMap[href="#tree/worlds/' + id + '"]').count(),1);
    assert(await fits());
  }
  for (const id of await p.evaluate(() => Object.keys({...peoples,...plateNotes}))) {
    await route('person/' + id);
    assert(await p.locator('.articleImage .plateButton').count(),id);
    assert(await p.locator('#articleSources a[href^="#books/"]').count(),id);
  }
  await route('person/thor');
  await p.locator('#articleThings a[href="#person/mjolnir"]').click();
  await p.locator('#sheet .primary').click();
  await p.locator('[data-plate=mjolnir]').click();
  await p.locator('.fullPlate').evaluate(img => img.decode());
  await p.getByText('Миниатюра',{exact:true}).waitFor();
  assert((await p.locator('.fullPlate').getAttribute('src')).includes('plate-v1-'));
  await p.keyboard.press('Escape');
  for (const [width,height,theme] of [[360,800,'light'],[390,830,'dark'],[780,390,'light'],[1280,900,'dark']]) {
    await p.setViewportSize({width,height});
    await p.evaluate(theme => {
      S.theme = theme;
      paint();
      Object.assign(document.documentElement.dataset,{size:'extra',motion:'off'});
    },theme);
    for (const hash of ['gallery/worlds','gallery/portraits','tree/worlds/alfheim','person/norns','person/fenrir','person/gram','events/anvil','events/bride']) {
      await route(hash);
      assert(await fits(),width + ' ' + hash);
      await p.locator('#root img').evaluateAll(imgs => Promise.all(imgs.map(img => {
        img.loading = 'eager';
        return img.decode();
      })));
      if (width <= 390 && (hash.startsWith('events/') || hash === 'gallery/worlds'))
        await p.screenshot({path:shots+'/'+hash.split('/')[1]+width+'.png'});
    }
  }
  await p.evaluate(() => { Object.assign(S,{scope:'g',safe:2,read:['g17']}); save(); });
  await route('gallery/events');
  assert.deepEqual(await p.locator('.atlasGrid .scene').evaluateAll(nodes=>nodes.map(n=>n.dataset.event)),
    ['bride','hammer-demand','bridal-veil']);
  await p.locator('.atlasGrid [data-event=bride]').click();
  assert(await p.locator('[data-next]').isEnabled());
  await p.keyboard.press('Escape');
  await p.evaluate(() => { Object.assign(S,{scope:'s',read:['s17']}); return render(); });
  assert.equal(await p.locator('.atlasGrid figure').count(),1);
  await p.locator('.atlasGrid .scene').click();
  assert(await p.locator('[data-next]').isDisabled());
  await p.keyboard.press('Escape');
  await p.evaluate(() => { Object.assign(S,{scope:'g',read:['g17']}); save(); });
  await route('events/anvil');
  await p.reload();
  assert.equal(await p.locator('.eventDetail').count(),0);
  await route('tree/worlds/asgard');
  assert.equal(await p.locator('.worldPoint').count(),1);
  assert(await p.locator('.worldPaint').evaluate(el => getComputedStyle(el).maskImage !== 'none'));
  await p.evaluate(() => { S.read = []; });
  await route('gallery/worlds');
  assert.equal(await p.locator('.atlasGrid').count(),0);
  assert(await p.evaluate(() => S.sceneStars.includes('s34') && S.sceneStars.includes(eventCatalog.at(-1).starId)));
  await p.close();
  console.log('Atlas categories, paintings, map, sources, return and offline thumbnails OK');
}
