const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 640 }, serviceWorkers: 'block' });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on('pageerror', (err) => {
      errors.push(err);
      console.error(err);
    });
    let missing = false;
    await p.route('http://study.test/**', async (route) => {
      let file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
      if (!/^(assets\/)?[\w.-]+$/.test(file) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
      if (missing && file.endsWith('.webp')) return route.abort();
      if (file === 'study.js') {
        const script = fs.readFileSync(file, 'utf8');
        return route.fulfill({
          contentType: 'text/javascript',
          body: script.replace(
            'window.trainingCount =',
            'window.inspectStudy = build; window.inspectPlan = plan; window.inspectRandom = randomOrder; window.trainingCount =',
          ),
        });
      }

      return route.fulfill({ path: file });
    });
    await p.addInitScript(() => {
      if (!localStorage.getItem('yggtree.v1'))
        localStorage.setItem(
          'yggtree.v1',
          JSON.stringify({
            read: [],
            stars: [],
            recent: [],
            factStars: [],
            theme: 'auto',
            safe: 0,
            scope: 'all',
            chooseReadingMode: false,
            study: { cards: { 'h.odin': { tries: 4, hits: 3, stage: 4, due: 1, history: [[1, 2, false]] } } },
          }),
        );
    });
    await p.goto('http://study.test/#study');
    const el = (selector) => p.locator('.training ' + selector);
    const click = (text) => p.locator('.training').getByText(text, { exact: true }).first().click();
    const jump = async (path) => {
      await p.evaluate((path) => go('study', ...path.split('/').filter(Boolean)), path);
      await p.waitForURL('**/#study' + (path ? '/' + path : ''));
      await p.locator('.training').waitFor();
    };
    const total = () => p.evaluate(() => Object.values(S.study.cards).reduce((n, c) => n + c.tries, 0));
    const fits = async () =>
      assert(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        await p.locator('.training').innerText(),
      );
    await click('Настройки раунда');
    await el('select[data-setting=size]').selectOption('20');
    await el('select[data-setting=mode]').selectOption('world');
    await click('Начать · 9');
    await el('.tr-art .print').waitFor();
    assert.equal(await p.isVisible('#nav'), false);
    await click('Текстовое задание');
    await el('.tr-answers button').first().waitFor();
    assert.equal(await el('.tr-art').count(), 0);
    await p.evaluate(() => {
      delete S.study.round;
      delete S.study.settings;
      save();
    });
    await p.goBack();
    await click('Выбрать тему');
    await el('input').waitFor();
    assert.equal(await p.locator('.training > .tr-grid a').count(), 16);
    assert.equal(
      await el('a[href^="#study/event-"]').count(),
      await p.evaluate(() => availableStories().length),
    );
    await click('Истории');
    await el('a[href^="#study/event-"]').first().click();
    await el('.primary').waitFor();
    await jump('topics');
    await click('Главы');
    await el('a[href="#study/g16"]').click();
    await el('.primary').waitFor();
    for (let i = 0; i < 16; i++) {
      await jump('route-' + i);
      await el('.primary').waitFor();
    }
    await jump('topics');
    await el('input').fill('Тор');
    await el('[href="#study/thor"]').click();
    await el('.primary').waitFor();
    assert.deepEqual(await p.evaluate(() => S.study.cards['h.odin']), {
      tries: 4,
      hits: 3,
      stage: 4,
      due: 1,
      history: [[1, 2, false]],
    });
    await p.goBack();
    assert.equal(await el('input').inputValue(), 'Тор');
    const modes = await p.evaluate(() => {
      const bank = inspectStudy(42);
      for (const scope of ['g', 's', 'all']) {
        S.scope = scope;
        for (const q of inspectStudy(84).questions) {
          if (q.proof?.some(([cid]) => !visible(chap[cid]))) throw Error(q.key);
          if (q.ids.some((id) => !eligible(db[id]))) throw Error(q.key);
        }
      }
      const keys = new Set();
      const modes = {};
      for (const q of bank.questions) {
        if (keys.has(q.key) || (q.options && !q.options.includes(q.answer))) throw Error(q.key);
        keys.add(q.key);
        modes[q.mode] = (modes[q.mode] || 0) + 1;
      }
      const [a, , b, , c] = bank.questions;
      const cards = { [a.key]: { miss: true }, [b.key]: { due: 1 } };
      const plan = inspectPlan([a, b, c], cards, 3, inspectRandom(42));
      if (plan[0] !== a.key || plan[1] !== b.key) throw Error(plan);
      return modes;
    });
    console.log(modes);
    assert.equal(Object.keys(modes).length, 14);
    const setup = async (mode, extra = {}) => {
      await p.evaluate(
        ({ mode, extra }) => {
          delete S.study.round;
          S.study.settings = { mode, size: 5, ...extra };
          save();
        },
        { mode, extra },
      );
      await jump('');
      await el('.tr-head .primary').click();
      await el('.tr-question').waitFor();
    };
    // The due legacy card must keep its original history and use its current interval.
    await setup('hint', { flash: true });
    assert.equal(await p.evaluate(() => S.study.round.keys[0]), 'h.odin');
    await click('Показать ответ');
    await p.reload();
    await click('Легко');
    const record = await p.evaluate(() => S.study.cards['h.odin']);
    assert.deepEqual(record.history[0], [1, 2, false]);
    assert.deepEqual([record.tries, record.hits, record.stage, record.history.length], [5, 4, 6, 2]);
    assert.equal(record.due - record.history[1][0], 60);
    await p.reload();
    await el('.tr-detail .primary').waitFor();
    assert.deepEqual(await p.evaluate(() => S.study.cards['h.odin']), record);
    for (const mode of Object.keys(modes)) {
      await setup(mode);
      await fits();
      if (mode === 'find') {
        await el('.tr-pin').first().click();
        assert.equal(await el('.tr-correct').count(), 1);
      } else if (mode === 'match') {
        for (let i = 0; i < 3 && !(await el('.tr-detail .primary').count()); i++) {
          await el('.tr-grid button').first().click();
          await el('.tr-grid > div:last-child button').first().click();
        }
      } else if (mode === 'order') {
        for (let i = 0; i < 3; i++) await el('.tr-answers .tr-answers button').nth(i).click();
        await click('Проверить');
      } else await el('.tr-answers button').first().click();
      await click('Далее');
      assert.equal(await p.evaluate(() => S.study.round.index), 1);
    }
    await setup('scene');
    await click('Не помню');
    const before = await total();
    const keys = await p.evaluate(() => S.study.round.keys);
    await el('.tr-detail a[href^="#events/"]').click();
    await p.waitForURL(/#events\//);
    await p.locator('.eventDetail').waitFor();
    const [id, sceneId] = new URL(p.url()).hash.split('/').slice(1);
    assert.equal(sceneId || id, keys[0].slice('scene.'.length));
    const target = p.locator('.eventDetail [data-event="'+(sceneId || id)+'"]');
    await target.waitFor();
    assert(await target.evaluate(node => {
      const box = node.getBoundingClientRect();
      return box.left >= -1 && box.right <= innerWidth+1;
    }));
    await p.goBack();
    await el('.tr-detail .primary').waitFor();
    await p.reload();
    await el('.tr-detail .primary').waitFor();
    assert.equal(await total(), before);
    assert.deepEqual(await p.evaluate(() => S.study.round.keys), keys);
    for (let i = 0; i < 4; i++) {
      await click('Далее');
      await click('Не помню');
    }
    await click('Итоги');
    await el('h3').first().waitFor();
    assert.equal(await total(), before + 4);
    await click('Повторить ошибки');
    await el('.tr-question').waitFor();
    await setup('quiz', { marathon: true });
    await click('Не помню');
    await click('Итоги');
    assert.equal(await el('h3').first().innerText(), 'Верно · 0 из 1');
    await setup('hint', { flash: true });
    await click('Показать ответ');
    await click('Легко');
    assert.equal(await p.evaluate(() => S.study.round.grades[0]), 3);
    await setup('quiz');
    await click('Не помню');
    const gradedKeys = await p.evaluate(() => {
      const [key] = S.study.round.keys;
      S.scope = key.startsWith('q.g') ? 's' : 'g';
      save();
      return [key, S.study.cards[key]];
    });
    const tries = await total();
    await p.reload();
    await el('.tr-question').waitFor();
    assert.equal(await total(), tries);
    assert.deepEqual(
      await p.evaluate(() => {
        const { index, keys } = S.study.round;
        if (index !== 1 || keys.length !== 5 || !keys.slice(1).every((k) => k.startsWith('q.' + S.scope)))
          throw Error(keys);
        return [keys[0], S.study.cards[keys[0]]];
      }),
      gradedKeys,
    );
    await jump('');
    await click('Продолжить');
    await el('.tr-question').waitFor();
    assert.equal(await p.evaluate(() => S.study.round.index), 1);
    await p.evaluate(() => {
      S.scope = 'all';
      save();
    });
    missing = true;
    await setup('portrait');
    await p.reload();
    await p.waitForFunction(() => S.study.round.text);
    await click('Не помню');
    const graded = await total();
    await p.evaluate(() => {
      S.safe = 2;
      S.read = [];
      save();
    });
    await p.reload();
    await p.locator('.training').waitFor();
    assert.equal(await total(), graded);
    assert.equal(await el('.tr-art').count(), 0);
    assert.equal(await p.evaluate(() => trainingCount()), 0);
    await jump('');
    await el('[href="#books"]').waitFor();
    await p.evaluate(() => {
      S.read = ['g16'];
      save();
    });
    await p.reload();
    assert(await p.evaluate(() => inspectStudy(1).questions.every((q) => q.ch === 'g16')));
    assert.deepEqual(errors, []);
    console.log('Study OK');
  } finally {
    await b.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
