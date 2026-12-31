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
    await testMenuSwitch(b, p.url());
    await testTouchMenu(b, p.url());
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
    await reader.locator('[data-book-action="read:g16"]').waitFor();
    await reader.locator('.brand').click();
    assert.equal(await reader.locator('.scene, .dailyFact').count(), 0);
    await reader.locator('.welcome a[href="#books"]').click();
    await reader.locator('[data-book-action="read:g16"]').click();
    await reader.locator('.brand').click();
    await reader.waitForURL('**/#home');
    await reader.reload();
    await reader.locator('.dailyFact[href^="#facts/g16-"]').waitFor();
    assert.equal(await reader.evaluate(() => S.safe), 2);
    assert.equal(await reader.locator('.feature .scene').getAttribute('data-scene'), '4');
    await reader.evaluate(() => go('tree', 'time'));
    await reader.waitForURL('**/#events');
    await reader.locator('.scene[data-scene="4"]').waitFor();
    assert.equal(await reader.locator('.scene').count(), 1);
    await reader.locator('.scene').click();
    await reader.locator('#viewer .painting').waitFor();
    await reader.keyboard.press('Escape');
    await reader.close();
    await p.locator('#openAtlas').click();
    await p.reload();
    await p.locator('.dailyFact').waitFor();
    await p.screenshot({ path: shots + '/home.png' });
    console.log(
      await p.evaluate(() => [
        DATA.length,
        PAIRS.length,
        CHAPTERS.length,
        allFacts().length,
        studyStats(),
        trainingCount(),
        matches('Тир')
          .map((e) => e.name)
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
          assert(await p.locator('.relGroup [href="#person/fenrir"]').count());
          if (width === 390) await p.screenshot({ path: shots + '/gleipnir-test.png' });
        }
        if (page === 'person/loki/links') {
          const kids = p.locator('.relGroup').filter({ hasText: 'Дети' });
          assert.equal(await kids.count(), 1);
          assert((await kids.locator('a').count()) >= 5);
        }
        if (page === 'person/thor/family') {
          assert((await p.locator('#cardPedigree .node').count()) >= 5);
          assert.equal(await p.locator('#cardPedigree path[data-child=ullr][data-parent=thor]').count(), 0);
          await p.locator('#cardPedigree [data-dir=up]').click();
          assert.equal(await p.locator('#cardPedigree [data-generation="1"]').count(), 0);
        }
        if (page === 'tree/graph') {
          if (width !== 320) {
            assert.equal(await p.locator('#lineageSearch').inputValue(), 'Сигурд');
            await p.locator('#lineageSearch').fill('');
          }
          await p.locator('.familyRoot>summary').first().click();
          await p.locator('.familyRoot[open] [data-layout="list"]').click();
          await p.locator('.familyRoot[open] [data-expand]').click();
          assert((await p.locator('.familyRoot[open] .member').count()) > 5);
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          if (width === 390) await p.screenshot({ path: shots + '/forest-test.png' });
          await p.locator('#lineageSearch').fill('Сигурд');
          assert((await p.locator('.familyRoot').count()) > 0);
        }
        if (page === 'tree/worlds/midgard') {
          if (width !== 320) assert((await p.locator('#worldInfo .worldGroup[open]').count()) > 5);
          else await p.locator('#worldInfo .toggleGroups').click();
          assert((await p.locator('#worldInfo .worldGroup[open]').count()) > 5);
          if (width === 390) await p.screenshot({ path: shots + '/world-test.png' });
        }
        if (page === 'person/asgard/links') {
          if (width === 390) await p.screenshot({ path: shots + '/asgard-test.png' });
          assert.equal(await p.locator('.relGroup h3').filter({ hasText: 'Обитатель' }).count(), 0);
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
          area.innerHTML = e.world === e.id ? worldGroups(e.id, edges) : groupLinks(edges).html;
          const titles = [...area.querySelectorAll('h3,summary')].map((x) => x.firstChild.textContent.trim());
          if (new Set(titles).size !== titles.length) errors.push([e.id, 'duplicate heading']);
          for (const row of area.querySelectorAll('.chips')) {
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
    await p.locator('#query').fill('Мйольнир');
    await p.locator('#results a[href="#person/mjolnir"]').click();
    await p.locator('[data-list="stars"]').click();
    await p.locator('#scope').selectOption('s');
    assert.equal(await p.locator('main h1').innerText(), 'Мйольнир');
    await p.locator('#scope').selectOption('all');
    await p.locator('#nav [href="#more"]').click();
    await p.locator('#root [href="#books"]').click();
    await p.locator('[data-book-action="read:g16"]').click();
    await p.locator('[href="#settings"]').click();
    await p.locator('[name=safe][value="2"]').check();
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
    await p.locator('[name=safe][value="0"]').check();
    p.once('dialog', (d) => d.accept());
    await Promise.all([
      p.waitForEvent('load'),
      p.locator('#restore').setInputFiles({
        name: 'yggtree.json',
        mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify(saved)),
      }),
    ]);
    await p.locator('[name=safe][value="2"]:checked').waitFor();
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
    await p.locator('[name=safe][value="0"]').check();
    await p.locator('#nav [href="#more"]').click();
    await p.locator('#root [href="#study"]').click();
    await p.getByText('Тренировка дня · 10', { exact: true }).click();
    await p.getByText('Не помню', { exact: true }).click();
    await p.getByText('Далее', { exact: true }).click();
    assert.equal(await p.evaluate(() => studyStats().due), 1);
    await p.locator('.brand').click();
    await p.waitForSelector('#query');
    await p.locator('#theme').click();
    await p.locator('#nav a[href="#tree"]').click();
    await p.locator('[href="#tree/path"]').click();
    await p.locator('#to').waitFor();
    await p.locator('#from').selectOption('odin');
    await p.locator('#to').selectOption('fenrir');
    assert((await p.locator('#drawing').innerText()).includes('Фенрир'));
    await p.locator('#nav [href="#more"]').click();
    await p.locator('#root [href="#facts"]').click();
    await p.locator('#shuffle').click();
    assert.equal(await p.locator('#cards article').count(), 1);
    await p.locator('#nav [href="#more"]').click();
    await p.locator('#root [href="#books"]').click();
    const files = fs.readdirSync('.').filter((n) => n.endsWith('.epub'));
    if (files.length === 2) {
      await p.locator('.bk-import input').setInputFiles(files);
      await p.locator('.bk [role=status]').filter({ hasText: 'EPUB подключён' }).waitFor();
      await p.reload();
      await p.waitForSelector('[data-book-action="remove:g"]');
      await p.locator('.bk input[type=search]').fill('Фенрир');
      await p.locator('.bk-results .bk-link').first().click();
      await p.locator('.bk-focus').waitFor();
    }

    await p.evaluate(() => go('study', 'routes'));
    await p.locator('.tr-choice').first().click();
    await p.getByText('Начать тренировку', { exact: true }).click();
    for (let i = 0; i < 10; i++) {
      await p.getByText('Не помню', { exact: true }).click();
      await p.getByText(i === 9 ? 'Итоги' : 'Далее', { exact: true }).click();
    }
    await p.getByText(/Верно 0 из 10/).waitFor();
    await p.reload();
    const route = await p.locator('.tr-choice').first().innerText();
    assert.match(route, /Попробовано: \d+ · Освоено: 0/);
    assert.doesNotMatch(route, /Пройден/);
    await p.setViewportSize({ width: 320, height: 780 });
    await p.locator('[href="#settings"]').click();
    await p.selectOption('[name=theme]', 'dark');
    await p.selectOption('[name=size]', 'extra');
    await p.selectOption('[name=motion]', 'off');
    await p.reload();
    await p.locator('html.dark[data-size=extra][data-motion=off]').waitFor();
    await p.getByText('Атлас готов к работе офлайн').waitFor();
    await p.evaluate(() => document.fonts.ready);
    assert(await p.evaluate(() => document.fonts.check('16px Literata', 'Один')));
    await p.locator('#nav a[href="#people"]').click();
    await p.locator('[data-view=gallery]').click();
    await p.reload();
    await p.locator('[data-layout=gallery] .entry').first().click();
    await p.locator('#viewer .stage .print').waitFor();
    await p.keyboard.press('ArrowRight');
    assert.match(await p.locator('#counter').innerText(), /^2 \/ /);
    await p.locator('[data-plus]').click();
    assert.equal(await p.locator('[data-reset]').innerText(), '140%');
    await p.locator('#favorite button').click();
    await p.locator('#openEntry').click();
    await p.locator('.profile').waitFor();
    assert.equal(await p.locator('#root .star').getAttribute('aria-pressed'), 'true');
    await p.locator('#focusMode').click();
    assert(!(await p.locator('#nav').isVisible()));
    await p.keyboard.press('Escape');
    assert(await p.locator('#nav').isVisible());
    await p.evaluate(() => go('tree', 'worlds', 'midgard'));
    await p.locator('.mapControls button').last().click();
    assert(await p.locator('.mapFrame').evaluate((el) => Number(el.dataset.scale) > 1));
    await p.locator('.mapControls button').nth(1).click();
    await p.evaluate(() => go('tree', 'graph'));
    await p.locator('#lineageSearch').fill('');
    await p.locator('.familyRoot').first().waitFor();
    await p.locator('.familyRoot').evaluateAll((roots) => roots.forEach((root) => (root.open = true)));
    await p.waitForFunction(() =>
      [...document.querySelectorAll('.familyRoot')].every((root) =>
        root.querySelector('[data-layout=chart]'),
      ),
    );
    await p.locator('[data-layout=chart]').evaluateAll((buttons) => buttons.forEach((b) => b.click()));
    const charts = p.locator('.familyChart .openTree');
    assert(await charts.count() > 0);
    for (const button of await charts.all()) {
      await button.evaluate(el => el.click());
      await p.locator('[data-zoom=actual]').click();
      const nodes = p.locator('.treeStage .node');
      assert(await nodes.count() > 0);
      const clipped = await nodes.evaluateAll((items) =>
        items
          .filter((node) => {
            const box = node.getBoundingClientRect();
            return [...node.querySelectorAll('b, small')].some((label) => {
              const r = label.getBoundingClientRect();
              return (
                r.height < 14 ||
                r.top < box.top ||
                r.bottom > box.bottom ||
                r.left < box.left ||
                r.right > box.right
              );
            });
          })
          .map((node) => node.innerText),
      );
      assert.deepEqual(clipped, []);
      await p.keyboard.press('Escape');
      await p.locator('.treeViewer').waitFor({ state: 'detached' });
    }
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
    await p.locator('.eventGrid').waitFor();
    await p.locator('[href="#events/timeline"]').click();
    await p.locator('.timeline .scene').first().waitFor();
    const scenes = await p.locator('.timeline .scene').evaluateAll(async elements => {
      const ids = new Set(elements.map(el => el.dataset.scene));
      const urls = new Set(elements.map(el => getComputedStyle(el.querySelector('.painting')).backgroundImage));
      for (const url of urls) {
        const image = new Image();
        image.src = url.slice(5, -2);
        await image.decode();
      }
      return ids.size;
    });
    assert.equal(scenes, 19);
    const pictures = await p.locator('.timeline .painting').evaluateAll(async (plates) => {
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
    await p.locator('.scene[data-scene="12"]').first().click();
    await p.locator('#viewer .painting').waitFor();
    assert.equal(await p.locator('#pictureTitle').innerText(), 'Тор и Мировой змей');
    await p.keyboard.press('Escape');
    assert.deepEqual(errors, []);
    console.log(
      'Navigation, layouts, search, edition, strict filter, saved data, offline reload and daily review OK',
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
  const tab = p.locator('#root > .chips a[href="#tree/close"]');
  await clickWithMovement(tab);
  await p.locator('#nearby').waitFor({ timeout: 2000 });
  assert(await tab.evaluate(a => a.classList.contains('active')));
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
  const branches = '#root > .chips a[href="#tree/branches"]';
  await slide(events, 16, 0);
  await p.locator(events + '[aria-current]').waitFor({ timeout: 2000 });
  await p.locator('#nav a[href="#tree"]').tap();
  await p.locator(branches).waitFor({ timeout: 2000 });
  await slide(branches, 30, 0);
  await slide(branches, 0, -50);
  await p.waitForTimeout(150);
  assert.equal(new URL(p.url()).hash, '#tree');
  await p.evaluate(() => window.scrollTo(0, 0));
  await slide(branches, 16, 0);
  await p.locator(branches + '.active').waitFor({ timeout: 2000 });
  await p.close();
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
  const map = p.locator('.gtPort');
  await map.waitFor();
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
  await map.evaluate(el => el.scrollIntoView({block:'center'}));
  assert.equal(await p.locator('.gtNode').count(), await p.evaluate(() =>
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
  assert.equal(await p.locator('.gtNode[data-who=thor]').isVisible(), false);
  await p.locator('.gtZoom button').first().tap();
  assert.equal(await visibleLines(), personalLines);
  await p.getByRole('button', {name:'Вписать связи'}).tap();
  await allLayers.tap();
  assert(await visibleLines() > personalLines);
  assert.equal(await p.locator('.gtNode.chosen').getAttribute('data-who'), 'loki');
  const withinMap = await map.evaluate(el => {
    const r = el.getBoundingClientRect();
    return [...el.querySelectorAll('.gtNode:not([hidden])')].every(node => {
      const b = node.getBoundingClientRect();
      return b.left >= r.left && b.right <= r.right && b.top >= r.top && b.bottom <= r.bottom;
    });
  });
  assert(withinMap);
  await p.locator('.gtFocus button').first().tap();
  await p.locator('.gtMap aside [data-who=fenrir]').first().tap();
  assert.equal(await p.locator('.gtNode.chosen').getAttribute('data-who'), 'fenrir');
  await p.locator('.gtClose').tap();
  assert.equal(await p.locator('.gtNode[hidden]').count(), 0);
  assert.equal(await p.evaluate(() => S.safe), 2);
  await p.evaluate(() => { S.safe = 0; });
  const canvas = p.locator('.canvas').first();
  async function bounds() {
    await p.waitForFunction(() => {
      const c = document.querySelector('.canvas'), r = c?.getBoundingClientRect();
      if (!r?.width || document.documentElement.scrollWidth > innerWidth) return false;
      return [...c.querySelectorAll('.diagram, .node')].every(el => {
        const b = el.getBoundingClientRect();
        return b.left >= r.left - 1 && b.right <= r.right + 1 &&
          b.top >= r.top - 1 && b.bottom <= r.bottom + 1;
      });
    }, null, { timeout: 3000 });
  }
  for (const id of ['njord', 'odin']) {
    await p.evaluate(id => go('tree', 'family', id), id);
    await p.locator('.node.focus[data-person=' + id + ']').waitFor();
    await bounds();
    for (const dy of [-80, 80]) {
      await canvas.evaluate(el => el.scrollIntoView({ block: 'center' }));
      const box = await canvas.boundingBox(), before = await p.evaluate(() => scrollY);
      await swipe(180, box.y + box.height / 2, dy);
      assert((before - await p.evaluate(() => scrollY)) * Math.sign(dy) > 20, id);
      assert(await canvas.evaluate(el => !el.scrollTop && !el.scrollLeft));
    }
  }
  const viewer = p.locator('.treeViewer'), stage = viewer.locator('.treeStage');
  const actual = p.locator('[data-zoom=actual]'), fit = p.locator('[data-zoom=fit]');
  const closed = () => viewer.waitFor({ state: 'detached' });
  const transform = () => stage.locator('.diagram').evaluate(el => el.style.transform);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.locator('.openTree').click();
  const scroll = await p.evaluate(() => scrollY);
  assert(await viewer.locator('.treeMini').isHidden());
  assert(await stage.locator('.focus b').isHidden());
  await p.keyboard.press('+');
  await actual.focus();
  await p.keyboard.press('Enter');
  assert(await stage.evaluate(el => {
    const r = el.getBoundingClientRect(), hero = el.querySelector('.focus').getBoundingClientRect();
    return hero.left >= r.left && hero.right <= r.right && hero.top >= r.top && hero.bottom <= r.bottom;
  }));
  assert.equal(await viewer.locator('output').innerText(), '100%');
  assert(await viewer.locator('.treeMini').isVisible());
  assert(await stage.locator('.focus small').isVisible());
  const before = await transform();
  await swipe(180, 370, -100);
  assert.notEqual(await transform(), before);
  assert.equal(await p.evaluate(() => scrollY), scroll);
  await gesture([[[95, 360], [205, 360]], [[70, 360], [230, 360]], [[40, 360], [260, 360]]]);
  assert.equal(await viewer.locator('output').innerText(), '200%');
  await fit.click();
  assert(await viewer.locator('.treeMini').isHidden());
  await actual.click();
  await p.locator('[data-zoom=minus]').click();
  assert(await stage.locator('.focus b').isVisible());
  assert(await stage.locator('.focus small').isHidden());
  await p.locator('[data-zoom=plus]').click();
  assert.equal(await viewer.locator('output').innerText(), '100%');
  await p.keyboard.press('Escape');
  await closed();
  assert(await p.locator('.openTree').evaluate(el => document.activeElement === el));
  assert.equal(await p.evaluate(() => scrollY), scroll);
  await canvas.locator('.focus').tap();
  assert.equal(await viewer.locator('output').innerText(), '100%');
  await p.goBack();
  await closed();
  await canvas.tap({ position: { x: 4, y: 4 } });
  await p.setViewportSize({ width: 780, height: 390 });
  await p.waitForFunction(() => {
    const r = document.querySelector('.treeStage').getBoundingClientRect();
    const d = document.querySelector('.treeStage .diagram').getBoundingClientRect();
    return d.top >= r.top - 1 && d.bottom <= r.bottom + 1 && d.left >= r.left - 1 && d.right <= r.right + 1;
  });
  await viewer.getByText('Закрыть').click();
  await closed();

  await bounds();
  await p.setViewportSize({ width: 390, height: 780 });
  await bounds();
  await canvas.locator('[data-person=bor]').tap();
  await stage.locator('[data-person=bor]').tap();
  await p.waitForURL('**/#tree/family/bor');
  await p.goBack();
  await viewer.waitFor();
  await p.keyboard.press('Escape');
  await closed();
  let lastView;
  for (const route of ['person/odin/family', 'tree/branches/odin']) {
    await p.evaluate(route => go(...route.split('/')), route);
    await p.waitForURL('**/#' + route);
    await p.locator('[data-dir=down]').click();
    await bounds();
    await p.locator('.openTree').click();
    await actual.click();
    await swipe(180, 370, -70);
    const view = lastView = await transform();
    await stage.locator('.focus').tap();
    await p.waitForURL('**/#person/odin');
    await p.locator('#back').click();
    await viewer.waitFor();
    assert.equal(await transform(), view);
    assert.equal(await p.locator('[data-dir=down]').getAttribute('aria-pressed'), 'true');
    await p.goBack();
    await closed();
    await bounds();
  }
  await p.locator('#nav [href="#events"]').click();
  await p.locator('#nav [href="#people"]').click();
  await p.locator('#nav [href="#tree"]').click();
  await p.waitForURL('**/#tree/branches/odin');
  assert.equal(await p.locator('[data-dir=down]').getAttribute('aria-pressed'), 'true');
  await p.locator('.openTree').click();
  assert.equal(await viewer.locator('output').innerText(), '100%');
  assert.equal(await transform(), lastView);
  await p.keyboard.press('Escape');
  await closed();
  await p.evaluate(() => go('tree','graph'));
  const family = p.locator('.familyRoot').first();
  await family.locator('summary').first().click();
  await family.locator('[data-expand]').click();
  const count = await family.locator('.familyFold[open]').count();
  assert(count > 1);
  await family.locator('[data-layout=chart]').click();
  await bounds();
  await family.locator('.openTree').click();
  await actual.click();
  await stage.locator('.focus').tap();
  await p.locator('#back').click();
  await viewer.waitFor();
  await p.goBack();
  await closed();
  assert.equal(await family.locator('.familyFold[open]').count(), count);
  assert(await family.locator('.familyChart').isVisible());
  await family.locator('[data-layout=list]').click();
  assert(await family.locator('.familyList').isVisible());
  await p.evaluate(() => go('tree', 'family', 'odin'));
  await p.locator('#from').waitFor();
  const checks = await p.evaluate(() => {
    const results = [];
    for (const scope of ['all', 'g', 's']) {
      const partial = CHAPTERS.filter(c => scope === 'all' || c.book === scope).slice(0, 10).map(c => c.id);
      for (const [safe, read] of [[0, []], [1, []], [1, partial], [2, []], [2, partial]]) {
        Object.assign(S, { scope, safe, read });
        render();
        const index = kinship();
        const nodes = [...document.querySelectorAll('.node')];
        if (safe === 2 && !read.length && (nodes.length || document.querySelector('.openTree'))) results.push('empty');
        for (const n of nodes) {
          const person = db[n.dataset.person];
          if (!eligible(person)) results.push(person.id);
          if (safe === 2 && !n.querySelector('small').textContent.startsWith(person.kind)) results.push(person.id);
        }
        for (const edge of document.querySelectorAll('[data-child]')) {
          const { child, parent } = edge.dataset;
          if (!index.records.get(child)?.some(([label, i]) => label === 'Родитель' && i === parent))
            results.push(child);
        }
      }
    }
    return results;
  });
  assert.deepEqual(checks, []);
  await p.evaluate(() => { Object.assign(S, {safe: 0, scope: 'all'}); render(); });
  await p.locator('.openTree').click();
  await actual.click();
  await stage.locator('.focus').click();
  await p.locator('#back').waitFor();
  await p.evaluate(() => { S.safe = 2; S.read = []; render(); });
  assert.equal(await p.locator('.profile').count(), 0);
  await p.goBack();
  await p.waitForURL('**/#tree/family/odin');
  await p.locator('#view').waitFor();
  assert.equal(await p.locator('.node,.treeViewer,.openTree').count(), 0);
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
    await p.locator('#root [href="#' + key + '"]').click();
    await p.waitForFunction(k => document.documentElement.dataset.page === k, key);
  };
  await p.goto(url);
  await p.locator('#openAtlas').click();
  assert.deepEqual(await p.locator('#nav a').allTextContents(), ['Главная', 'Справочник', 'Древо', 'События', 'Ещё']);
  await p.locator('.feature .scene').click();
  assert.equal(await p.locator('#pictureTitle').innerText(), await p.locator('figcaption').innerText());
  await p.keyboard.press('Escape');
  const progress = await p.evaluate(() => {
    const record = { stage: 4, hits: 3, tries: 4, due: 1, history: [[1, 2, false]] };
    S.study.cards = { 'h.odin': record, 'b.odin': record };
    const stats = studyStats();
    save();
    return [stats, S.study];
  });
  await p.reload();
  await p.locator('.feature').waitFor();
  assert(!(await p.locator('main').innerText()).includes(progress[0].rank));
  await nav('tree');
  await p.locator('[href="#tree/worlds"]').click();
  await p.locator('.mapFrame').waitFor();
  assert.equal(await p.locator('progress, .discovered').count(), 0);
  await p.locator('.mapControls button').last().click();
  await nav('events');
  await nav('tree');
  assert(await p.locator('.mapFrame').evaluate(el => Number(el.dataset.scale) > 1));
  await nav('people');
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
  assert.equal(await p.locator('.profile [href$="/family"]').count(), 1);
  await p.locator('#back').click();
  assert.equal(await search.inputValue(), 'Один');
  assert(await p.locator('.entry').evaluate(a => document.activeElement === a));
  await search.fill('р');
  const ids = await p.locator('.entry').evaluateAll(rows => rows.map(a => a.hash));
  assert(ids.length > 2);
  await p.locator('.entry').first().click();
  await p.locator('.profile [href$="/links"]').click();
  await p.locator('.profile [href$="/links"].active').waitFor();
  const session = await p.context().newCDPSession(p);
  const box = await p.locator('.portraitZoom').boundingBox();
  for (const [type, x] of [['touchStart', 235], ['touchMove', 130], ['touchEnd', 0]])
    await session.send('Input.dispatchTouchEvent', {
      type, touchPoints: x ? [{ x, y: box.y + 40 }] : [],
    });
  await p.waitForURL('**/' + ids[1]);
  await p.locator('.portraitZoom').click();
  assert.equal(await p.locator('#counter').innerText(), '2 / ' + ids.length);
  await p.keyboard.press('Escape');
  await p.locator('#scope').selectOption('s');
  assert(await p.evaluate(() => {
    const available = history.state.selection.filter(id => eligible(db[id]));
    return !$('.profile') || $('.turn span').textContent.endsWith('/ ' + available.length);
  }));
  await p.locator('#scope').selectOption('all');
  await nav('events');
  await nav('people');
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
  const chapter = p.locator('[data-book-action="open:s35"]');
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
    await p.locator('.profile article p').first().waitFor();
    assert.equal(await p.locator('.profile .active').innerText(), 'В книгах');
    assert(await p.locator('.profile article a[href^="#books/"].chip').count());
  }
  await p.locator('.profile article a.chip').first().click();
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
      if (safe && scenes.some(b => b.dataset.scene !== '4')) bad.push('scene');
      events('timeline');
      if ([...root.querySelectorAll('.timeline a[href^="#books/"]')].some(a => !visible(chap[a.hash.split('/')[1]]))) bad.push('events');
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
    await p.waitForFunction(hash => root.dataset.route === '#' + hash, hash);
  };
  await p.locator('.feature .star').click();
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
  await p.locator('#query').fill('Тор');
  const facts = p.locator('#results .searchGroup').filter({ hasText: 'Факты' });
  await facts.locator('button').click();
  await facts.locator('.bk-link').nth(7).click();
  await p.locator('.bk-import').waitFor();
  await p.goBack();
  await facts.locator('.bk-link').nth(7).waitFor();
  assert(await facts.locator('.bk-link').nth(7).evaluate(el => document.activeElement === el));
  await route('tree/close/odin');
  assert.equal(await p.locator('#nearby [data-role="Супруги"]').count(), 2);
  assert.equal(await p.locator('.layers input:checked').count(), 1);
  await p.locator('.layers [value=foes]').check();
  await p.locator('#nearby [data-person=fenrir]').waitFor();
  await p.screenshot({ path: shots + '/near.png' });
  await p.locator('#nearby [data-person=thor]').press('Enter');
  await p.locator('#nearby .focus[data-person=thor]').waitFor();
  assert(await p.locator('.layers [value=foes]').isChecked());
  await p.locator('#from').selectOption('loki');
  await p.locator('#nearby .focus[data-person=loki]').waitFor();
  assert.equal(await p.locator('#nearby [data-role="Супруги"]').count(), 4);
  await route('tree/path');
  await p.locator('#from').selectOption('thor');
  await p.locator('#to').selectOption('baldr');
  await p.locator('.comparison a[href="#person/odin"]').first().waitFor();
  assert(await p.locator('.step a[href^="#books/"]').count());
  await p.locator('#to').selectOption('mjolnir');
  assert((await p.locator('#drawing').innerText()).includes('не найдена'));
  await p.locator('.layers [value=objects]').check();
  assert.equal(await p.locator('.step').count(), 1);
  await p.locator('.layers [value=kin]').uncheck();
  await p.locator('.layers [value=objects]').uncheck();
  await p.locator('.layers [value=allies]').check();
  await p.locator('#from').selectOption('hrungnir');
  await p.locator('#to').selectOption('mokkurkalfi');
  assert.equal(await p.locator('.step a[href="#books/s15/28"]').count(), 1);
  await p.locator('.layers [value=places]').check();
  await p.locator('#from').selectOption('thor');
  await p.locator('#to').selectOption('asgard');
  assert.equal(await p.locator('.step').count(), 1);
  await route('person/loki/links');
  const child = p.locator('.relGroup [href="#person/fenrir"]').first();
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
  await p.locator('#back').click();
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
  await p.locator('#to').selectOption('loki');
  assert.equal(await p.locator('.step').count(), 0);
  assert.equal(await p.locator('.comparison a[href="#person/angrboda"]').count(), 0);
  await p.locator('#discover').click();
  assert.equal(await p.locator('[data-clue]').filter({hasText:'волк сын Локи'}).count(), 0);
  await input.fill('волк сын Локи');
  assert.equal(await p.locator('#sheet a[href="#person/fenrir"]').count(), 0);
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  await p.evaluate(() => {Object.assign(S,{scope:'s',safe:2,read:['s8']});save();});
  await route('person/fenrir/links');
  await p.locator('.relGroup [href="#person/loki"]').first().click();
  assert(await p.evaluate(() => !$('#sheet').innerText.includes(db.loki.desc)));
  await p.locator('#sheet button').click();
  await p.locator('#sheet').waitFor({state:'detached'});
  await p.locator('#discover').click();
  assert.equal(await p.locator('[data-clue]').count(), 2);
  await p.keyboard.press('Escape');
  await p.locator('#sheet').waitFor({state:'detached'});
  await p.evaluate(() => {Object.assign(S,{scope:'all',safe:0,theme:'dark'});save();paint();});
  await route('facts/pairs');
  assert.equal(await p.locator('.pair').count(), 24);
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
    await route('books');
    await p.locator('.bk-import input').setInputFiles(files);
    await p.locator('.bk [role=status]').filter({hasText:'Светланов'}).waitFor();
    await route('events/farewell');
    await p.locator('.eventVersion [href="#books/g33/83"]').click();
    await p.locator('.bk-focus small').filter({hasText:'§ 83'}).waitFor();
    await route('books');
    await p.locator('#discover').click();
    await input.fill('Мьёлльнир');
    await p.locator('#sheet details').filter({hasText:'Фрагменты EPUB'}).locator('.bk-link').first().click();
    await p.locator('.bk-focus').waitFor();
    const origin = p.url();
    const who = p.locator('[data-book-action^="person:"]').first();
    await who.click();
    await p.locator('#sheet .primary').click();
    await p.locator('#back').click();
    await p.waitForURL(origin);
    await p.locator('.bk-focus').waitFor();
    assert(await who.evaluate(el => document.activeElement === el));
    assert(await p.evaluate(() => validCollections(S) && S.trail.some(x => x.startsWith('books/'))));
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
    await p.waitForFunction(hash => root.dataset.route === '#' + hash,hash);
  };
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
    (!$('#viewer').open || $('#viewer').scrollWidth <= $('#viewer').clientWidth));
  await route('events');
  await p.context().setOffline(true);
  await p.reload();
  await p.locator('.eventGrid').waitFor();
  assert.equal(await p.locator('.eventGrid figure').count(),19);
  await p.screenshot({path:shots+'/events.png'});
  const ids = await p.locator('.eventGrid figure a').evaluateAll(nodes => nodes.map(a => a.hash.slice(1)));
  for (const hash of ids) {
    await route(hash);
    assert(await fits(),hash);
    assert(await p.locator('.eventDetail .eventVersion').count(),hash);
    await p.locator('.eventDetail .scene').click();
    assert.equal(await p.locator('#pictureTitle').innerText(),await p.locator('h1').innerText());
    if (hash === 'events/creation') assert.equal(await p.locator('[data-identify]').count(),0);
    await p.keyboard.press('Escape');
  }
  await route('events');
  const fishing = p.locator('.eventGrid [href="#events/fishing"]');
  await fishing.evaluate(a => { a.scrollIntoView({block:'center'}); a.focus(); });
  const position = await p.evaluate(() => scrollY);
  await fishing.press('Enter');
  await p.locator('.eventDetail').waitFor();
  await p.locator('#back').click();
  await fishing.waitFor();
  assert(await fishing.evaluate((el,y) => document.activeElement === el && Math.abs(scrollY-y)<3,position));
  await p.locator('[href="#events/theme/journeys"]').click();
  await p.locator('.eventThemes .active[href="#events/theme/journeys"]').waitFor();
  assert.equal(await p.locator('.eventGrid figure').count(),4);
  await fishing.click();
  await p.locator('.eventDetail .scene').click();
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
  await p.locator('[data-list=sceneStars]').click();
  await p.locator('[href="#books/g33/83"]').click();
  await p.locator('.bk-import').waitFor();
  await route('books/g33');
  await p.locator('.eventLink a').click();
  await p.locator('[href="#facts/g33-6"]').click();
  await p.locator('.eventLink a').click();
  await p.locator('[href="#study/g33"]').click();
  await p.waitForURL('**/#study/g33');
  await route('events/sword');
  await p.locator('.eventVersion [href="#events/ragnarok"]').click();
  await p.locator('.eventVersion [href="#events/sword"]').waitFor();
  await route('tree/path');
  await p.locator('#from').selectOption('odin');
  await p.locator('#to').selectOption('baldr');
  await p.locator('.layers [value=events]').check();
  await p.locator('.layers [value=kin]').uncheck();
  await p.locator('.step [href="#books/g33/83"]').waitFor();
  await p.locator('#drawing [href="#events/farewell"]').click();
  await p.locator('.eventDetail').waitFor();
  await route('events');
  await p.locator('[data-image=baldr]').click();
  await p.locator('#viewer [href="#events/farewell"]').click();
  await p.locator('#back').click();
  await p.locator('.eventGrid').waitFor();
  assert(await p.evaluate(() => document.activeElement.dataset.image === 'baldr'));
  await p.locator('#discover').click();
  await p.locator('#sheet input').fill('Прощание с Бальдром');
  await p.locator('#sheet [href="#events/farewell"]').click();
  await p.locator('.eventDetail').waitFor();
  await p.locator('#scope').selectOption('s');
  assert.equal(await p.locator('.eventVersion').count(),1);
  assert.equal(await p.locator('[href^="#books/g33"]').count(),0);
  await p.locator('#scope').selectOption('all');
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
        events();
        check(!!$('.eventGrid [data-image=baldr]') === any,'gallery');
        check(!!$('.eventGrid [href="#events/wisdom"]') === visible(chap.g11),'solo');
        if (safe && read.includes('s6')) check(!root.textContent.includes('источника Урд'),'norns');
        events('farewell');
        check(root.querySelectorAll('.eventVersion').length === Number(g)+Number(s),'accounts');
        check(!!$('.eventDetail [data-image=baldr]') === any,'image');
        check(root.textContent.includes('дротик') === g,'g33');
        check(root.textContent.includes('Стрела Хода') === s,'s19');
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
    await p.waitForFunction(hash => root.dataset.route === '#' + hash,hash);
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
  assert.equal(artFiles,65);
  await route('more');
  await p.locator('#root [href="#gallery"]').tap();
  await p.locator('.atlasGrid .scene').last().click();
  await p.waitForFunction(() => $('.stage .painting').style.backgroundImage.includes('original-v1-anvil'));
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
  await p.locator('#worldInfo .plateButton').waitFor();
  assert.equal(await p.locator('.mapFrame').getAttribute('data-scale'),'2');
  await p.goBack();
  await p.waitForFunction(() => root.dataset.route === '#tree/worlds');
  await p.locator('.worldList a').last().press('Enter');
  await p.locator('#worldInfo [data-plate=muspelheim]').waitFor();
  await p.goBack();
  await p.waitForFunction(() => root.dataset.route === '#tree/worlds');
  assert(await p.locator('.worldList a').last().evaluate(a => document.activeElement === a));
  for (const id of await p.evaluate(() => Object.keys(worldPoints))) {
    await route('tree/worlds/' + id);
    assert(await p.locator('#worldInfo [data-plate="' + id + '"]').count());
    assert(await fits());
  }
  for (const id of await p.evaluate(() => Object.keys({...peoples,...plateNotes}))) {
    await route('person/' + id);
    assert(await p.locator('.plateDetail').count(),id);
    assert(await p.locator('.atlasSection a[href^="#books/"]').count(),id);
  }
  await route('person/thor');
  await p.locator('.plateLink a[href="#person/mjolnir"]').click();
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
  assert.equal(await p.locator('.atlasGrid figure').count(),1);
  await p.locator('.atlasGrid .scene').click();
  assert(await p.locator('[data-next]').isDisabled());
  await p.keyboard.press('Escape');
  await route('events/anvil');
  await p.reload();
  assert.equal(await p.locator('.eventDetail').count(),0);
  await route('tree/worlds/asgard');
  assert.equal(await p.locator('.worldPoint').count(),1);
  assert(await p.locator('.worldPaint').evaluate(el => getComputedStyle(el).maskImage !== 'none'));
  await p.evaluate(() => { S.read = []; });
  await route('gallery/worlds');
  assert.equal(await p.locator('.atlasGrid').count(),0);
  assert(await p.evaluate(() => S.sceneStars.includes('s34')));
  await p.close();
  console.log('Atlas categories, paintings, map, sources, return and offline thumbnails OK');
}
