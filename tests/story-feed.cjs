'use strict';
const fs = require('node:fs'), assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({viewport:{width:320,height:640},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    const base = 'http://127.0.0.1:8123/';
    await p.route(base + '**', r => {
      const file = new URL(r.request().url()).pathname.slice(1) || 'index.html';
      if (!/^(assets\/)?[\w.-]+$/.test(file) || !fs.existsSync(file)) return r.fulfill({status:404});
      return r.fulfill({path:file});
    });
    await p.addInitScript(() => { delete Navigator.prototype.serviceWorker; });
    await p.goto(base+'#events');
    const go = route => p.evaluate(route => atlasNav.visit('#'+route),route);
    await p.evaluate(() => {
      Object.assign(S,{scope:'all',safe:0,chooseReadingMode:false,sceneStars:['g6'],eventStars:['creation']});
      save();
      return atlasNav.render();
    });
    assert.equal(await p.locator('.storyCard').count(),96);
    const report = await p.evaluate(() => {
      const failures = [];
      for (const c of CHAPTERS) {
        Object.assign(S,{scope:c.book,safe:2,read:[c.id]});
        const entries = availableStories();
        for (const e of entries) {
          storyArticle(e,entries);
          const other = c.book === 'g' ? 'Светланов' : 'Гейман';
          if (root.innerText.includes(other) || document.body.scrollWidth > innerWidth)
            failures.push([c.id,e.id,'author or overflow']);
          for (const a of root.querySelectorAll('a[href]')) {
            const [type,id] = a.hash.slice(1).split('/');
            if (type === 'person' && !eligible(db[id]) || type === 'books' && id !== c.id ||
                type === 'events' && id && !entries.some(x => x.id === id) ||
                type === 'facts' && !id.startsWith(c.id+'-')) failures.push([c.id,e.id,a.hash]);
          }
        }
      }
      Object.assign(S,{scope:'all',safe:0,read:[]});
      return failures;
    });
    assert.deepEqual(report,[]);
    await p.evaluate(() => atlasNav.render());
    await p.tap('#storyFilters');
    assert.equal(await p.locator('[name=theme] option').count(),7);
    await p.selectOption('[name=hero]','loki');
    await p.tap('.storyFilters [type=submit]');
    await p.waitForSelector('#clearStories');
    const list = await p.locator('.storyCard').evaluateAll(a => a.map(x => x.hash));
    assert(list.length>4 && list.some(hash => hash.split('/')[1] === 'hammer') && !list.includes('#events/creation'));
    await p.tap('.storyCard[href="'+list.at(-2)+'"]');
    const [,last,scene] = list.at(-1).split('/');
    assert.equal(await p.locator('#nextStory').getAttribute('href'),'#events/'+last);
    await p.tap('#nextStory');
    if (scene) assert.equal(await p.locator('.eventDetail .scene').first().getAttribute('data-event'),scene);
    await p.tap('#endStories');
    await p.waitForFunction(hash => document.activeElement?.hash === hash && scrollY > 0,list.at(-2));
    assert.equal(await p.locator('.storyCard').count(),list.length);
    await p.tap('#clearStories');
    await p.tap('.storyCard[href="#events/creation"]');
    assert.equal(await p.locator('.eventDetail .star.on').count(),1);
    assert.equal(await p.locator('.storySources h3').count(),2);
    await p.tap('.eventDetail .scene');
    await p.tap('#viewer .star.on');
    assert.deepEqual(await p.evaluate(() => [S.eventStars,S.sceneStars]),[['creation'],[]]);
    await p.keyboard.press('Escape');
    await p.waitForSelector('#viewer[open]',{state:'detached'});
    await go('events/song');
    assert.equal(await p.locator('.eventDetail .scene').count(),0);
    await p.tap('.eventDetail .star');
    assert(await p.evaluate(() => favoriteEntries().some(x => x.id === 'song') &&
      historyEntries().some(x => x.route === 'events/song')));
    await go('person/loki');
    const strip = p.locator('.articleStories a');
    const selection = await strip.evaluateAll(links => links.map(a => a.hash));
    assert(selection.length > 1);
    await strip.first().tap();
    assert.equal(await p.locator('#nextStory').getAttribute('href'),selection[1]);
    await go('events/signy');
    assert.equal(await p.locator('.storyPages .scene').count(),2);
    await p.tap('[aria-label="Следующая сцена"]');
    await p.waitForFunction(() => document.querySelector('.storySeries [aria-live]').textContent.includes('2 из 2'));
    await p.tap('[data-event="volsung-last"]');
    await p.tap('[data-identify]');
    assert.equal(await p.locator('.stage [data-point]').count(),5);
    await p.tap('#viewer .star');
    assert(await p.evaluate(() => S.sceneStars.includes('art-volsung-last')));
    await p.tap('#viewer [data-prev]');
    assert.equal(await p.locator('#pictureTitle').innerText(),'Сигни на корабле отца');
    assert.equal(await p.locator('#viewer .star.on').count(),0);
    await p.goBack();
    await p.waitForSelector('#viewer[open]',{state:'detached'});
    await go('events/ragnarok');
    assert(await p.locator('.storyPages > div').count() >= 3);
    const series = await p.evaluate(() => availableEvents().filter(e => e.storyId)
      .map(e => ({id:e.id,story:e.storyId,marks:e.marks.length+e.details.length})));
    assert(series.length >= 32);
    let checked = 0;
    for (const {id,story,marks} of series) {
      await go('events/'+story+'/'+id);
      const picture = p.locator('[data-event="'+id+'"]');
      const box = await picture.boundingBox();
      assert(box.x > 0 && box.x + box.width < 321,id);
      await picture.tap();
      await p.tap('[data-identify]');
      const points = p.locator('#viewer .mark');
      assert.equal(await points.count(),marks,id);
      for (let i=0; i<marks; i++) {
        const point = points.nth(i);
        await point.tap();
        assert.equal(await point.getAttribute('aria-pressed'),'true',id+' '+i);
        assert((await p.locator('.roleInfo').innerText()).includes(await point.getAttribute('aria-label')),id+' '+i);
        checked++;
      }
      await p.tap('#viewer [data-close]');
      await p.waitForSelector('#viewer[open]',{state:'detached'});
    }
    console.log(series.length,'additional scenes,',checked,'mark taps');
    await p.evaluate(() => Object.assign(S,{safe:2,scope:'s',read:['s7']}));
    await go('events/wisdom');
    assert.equal(await p.locator('.storySources h3').count(),1);
    assert.equal(await p.locator('.scene').count(),0);
    await go('events/ragnarok');
    assert.equal(await p.locator('.eventDetail').count(),0);
    assert.doesNotMatch(await p.locator('#root').innerText(),/Рагнарёк|Тор|Один/);
    await go('events');
    assert.equal(await p.locator('.storyCard[href="#events/signy"]').count(),0);
    assert(await p.evaluate(() => document.body.scrollWidth <= innerWidth));
    assert.deepEqual(errors,[]);
    console.log('Feed, filters, return, two authors, series, stars, restricted chapters OK');
  } finally { await b.close(); }
})().catch(err => {console.error(err); process.exitCode = 1; });
