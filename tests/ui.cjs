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
    const reader = await b.newPage({ viewport: { width: 320, height: 740 } });
    await reader.goto(p.url());
    assert.equal(await reader.locator('.dailyFact').count(), 0);
    assert(await reader.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await reader.locator('#startReading').click();
    await reader.locator('[data-book-action="read:g16"]').waitFor();
    await reader.locator('.brand').click();
    await reader.locator('.welcome a[href="#books"]').click();
    await reader.locator('[data-book-action="read:g16"]').click();
    await reader.locator('.brand').click();
    await reader.waitForURL('**/#home');
    await reader.reload();
    await reader.locator('.dailyFact[href^="#facts/g16-"]').waitFor();
    assert.equal(await reader.evaluate(() => S.safe), 2);
    await reader.evaluate(() => go('tree', 'time'));
    await reader.locator('.scene[data-scene="4"]').waitFor();
    assert.equal(await reader.locator('.scene').count(), 1);
    await reader.locator('.scene').click();
    await reader.locator('#viewer .painting').waitFor();
    await reader.keyboard.press('Escape');
    await reader.close();
    await p.locator('#openAtlas').click();
    await p.reload();
    await p.locator('.dailyFact').waitFor();
    await p.screenshot({ path: 'work/home.png' });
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
        'tree/time',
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
          if (width === 390) await p.screenshot({ path: 'work/gleipnir-test.png' });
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
          await p.locator('.familyRoot>summary').first().click();
          await p.locator('.familyRoot[open] [data-layout="list"]').click();
          await p.locator('.familyRoot[open] [data-expand]').click();
          assert((await p.locator('.familyRoot[open] .member').count()) > 5);
          assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          if (width === 390) await p.screenshot({ path: 'work/forest-test.png' });
          await p.locator('#lineageSearch').fill('Сигурд');
          assert((await p.locator('.familyRoot').count()) > 0);
        }
        if (page === 'tree/worlds/midgard') {
          await p.locator('#worldInfo .toggleGroups').click();
          assert((await p.locator('#worldInfo .worldGroup[open]').count()) > 5);
          if (width === 390) await p.screenshot({ path: 'work/world-test.png' });
        }
        if (page === 'person/asgard/links') {
          if (width === 390) await p.screenshot({ path: 'work/asgard-test.png' });
          assert.equal(await p.locator('.relGroup h3').filter({ hasText: 'Обитатель' }).count(), 0);
        }
        if (width === 390 && ['home', 'study', 'books', 'tree', 'person/odin'].includes(page))
          await p.screenshot({ path: 'work/mobile' + page.split('/')[0] + '.png' });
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
    await p.locator('#nav [href="#books"]').click();
    await p.locator('[data-book-action="read:g16"]').click();
    await p.locator('[href="#settings"]').click();
    await p.locator('[name=safe][value="2"]').check();
    assert(await p.evaluate(() => allFacts().every((f) => f.c.id === 'g16')));
    await p.context().setOffline(true);
    await p.reload();
    await p.waitForSelector('#dump');
    assert(await p.evaluate(() => S.stars.includes('mjolnir') && S.safe === 2 && S.read.includes('g16')));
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
    await p.locator('[name=safe][value="0"]').check();
    await p.locator('#nav [href="#study"]').click();
    await p.getByText('Тренировка дня · 10', { exact: true }).click();
    await p.getByText('Не помню', { exact: true }).click();
    await p.getByText('Далее', { exact: true }).click();
    assert.equal(await p.evaluate(() => studyStats().due), 1);
    await p.locator('.brand').click();
    await p.waitForSelector('.hero');
    await p.locator('#theme').click();
    await p.locator('#nav a[href="#tree"]').click();
    await p.locator('[href="#tree/path"]').click();
    await p.locator('#to').waitFor();
    await p.locator('#from').selectOption('odin');
    await p.locator('#to').selectOption('fenrir');
    assert((await p.locator('#drawing').innerText()).includes('Фенрир'));
    await p.locator('#nav a[href="#facts"]').click();
    await p.locator('#shuffle').click();
    assert.equal(await p.locator('#cards article').count(), 1);
    await p.locator('#nav a[href="#books"]').click();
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
    assert(await p.locator('.mapFrame').evaluate((el) => el.scrollWidth > el.clientWidth));
    await p.locator('.mapControls button').nth(1).click();
    await p.evaluate(() => go('tree', 'graph'));
    await p.locator('.familyRoot').first().waitFor();
    await p.locator('.familyRoot').evaluateAll((roots) => roots.forEach((root) => (root.open = true)));
    await p.waitForFunction(() =>
      [...document.querySelectorAll('.familyRoot')].every((root) =>
        root.querySelector('[data-layout=chart]'),
      ),
    );
    await p.locator('[data-layout=chart]').evaluateAll((buttons) => buttons.forEach((b) => b.click()));
    const nodes = p.locator('.familyChart .node');
    assert((await nodes.count()) > 0);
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
    const fit = p.locator('.familyChart [data-zoom=fit]').first();
    await fit.click();
    assert.equal(await fit.innerText(), '100%');
    await fit.click();
    assert.equal(await fit.innerText(), 'Целиком');
    for (const page of [
      'home',
      'people',
      'books/g33',
      'tree/time',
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
    await p.locator('.timeline .scene').first().waitFor();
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
