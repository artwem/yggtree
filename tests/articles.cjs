'use strict';
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({viewport:{width:320,height:640},hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
    p.setDefaultTimeout(5000);
    const errors = [];
    p.on('pageerror', e => { errors.push(e.message); console.error(e); });
    await p.route('http://localhost/**', route => {
      const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
      if (!/^(assets\/)?[a-z0-9.-]+$/.test(file) || !fs.existsSync(file)) return route.abort();
      return route.fulfill({path:file});
    });
    const direct = hash => p.goto('http://localhost/#' + hash);
    const visit = hash => p.evaluate(hash => atlasNav.visit('#' + hash),hash);
    const check = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
    const article = p.locator('.readerArticle');
    await direct('person/thor');
    await article.waitFor();
    await p.evaluate(() => document.fonts.ready);
    assert(await check());
    assert.equal(await article.locator('a[href^="#study"], .turn, #cardPedigree, a[href^="#person/thor/"]').count(),0);
    assert.equal(await article.locator('a[href="#tree/great/thor"]').count(),1);
    const parent = '#articleRelations a[href="#person/odin"]';
    assert((await p.locator(parent).boundingBox()).y < 545);
    assert.equal(await article.locator('#articleThings a[href="#person/mjolnir"]').count(),1);
    await p.locator('.portraitZoom').evaluate(button => {
      const touch = x => new Touch({identifier:1,target:button,clientX:x,clientY:120});
      button.dispatchEvent(new TouchEvent('touchstart',{touches:[touch(126)],bubbles:true}));
      button.dispatchEvent(new TouchEvent('touchend',{changedTouches:[touch(10)],bubbles:true}));
    });
    assert(p.url().endsWith('#person/thor'));
    await p.click('.portraitZoom');
    await p.waitForSelector('#viewer[open] .stage .print');
    assert.equal(await p.locator('#viewer [data-next]:visible, #viewer [data-prev]:visible').count(),0);
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.innerText('#pictureTitle'),'Тор');
    await p.keyboard.press('Escape');
    await p.waitForSelector('#viewer[open]',{state:'hidden'});
    await p.click(parent);
    await p.waitForSelector('#sheet .preview h2:text-is("Один")');
    await p.locator('#sheet .mention').first().click();
    assert.equal(await p.locator('dialog[open]').count(),1);
    assert.notEqual(await p.innerText('#sheet .preview h2'),'Один');
    await p.goBack();
    await p.waitForSelector('#sheet .preview h2:text-is("Один")');
    await p.locator('#sheet .mention').first().click();
    await p.click('#sheet [data-previous]');
    await p.waitForSelector('#sheet .preview h2:text-is("Один")');
    await p.keyboard.press('Escape');
    await p.waitForFunction(sel => document.activeElement.matches(sel),parent);
    const story = p.locator('#articleStories a').first();
    const href = await story.getAttribute('href');
    await story.locator('.painting').click();
    await p.waitForURL('**/' + href);
    assert.equal(await p.locator('dialog[open]').count(),0);
    assert(await p.evaluate(() => history.state.storyCollection.ids.includes(location.hash.split('/')[1])));
    await p.goBack();
    await article.waitFor();
    await visit('person/frigg');
    await p.click('#articlePairs a[href="#person/freya"]');
    await p.click('#sheet .primary');
    assert.equal(await p.innerText('.profile h1'),'Фрейя');
    assert.match(await article.textContent(),/Гейман.*Светланов/s);
    assert.equal(await article.locator('#articlePairs .distinction').count(),2);
    for (const id of ['vali','valiloki','asgard','mjolnir','skadi','skadiman']) {
      await visit('person/' + id);
      assert(await check(),id);
      assert.equal(await article.locator('section:empty,details:empty,.articleLinks:empty').count(),0);
    }
    await visit('person/thor/refs');
    assert(await p.locator('#articleSources').evaluate(el => el.open));
    await visit('person/thor/family');
    assert(await article.locator('.articleMap').isVisible());
    await visit('person/odin');
    assert.match(await article.textContent(),/Старшая Эдда.*Беллоуза/s);
    await visit('facts/edda');
    assert.equal(await p.locator('.stanza').count(),6);
    await visit('facts');
    await p.fill('#factQuery','Тора');
    const fact = p.locator('#cards .sourceFact').first();
    const permanent = fact.locator('a[href^="#facts/"]');
    const url = await permanent.getAttribute('href');
    await permanent.click();
    assert(p.url().endsWith(url));
    await p.click('.sourceFact .star');
    assert(await p.evaluate(() => S.factStars.includes(location.hash.split('/')[1])));
    await p.goBack();
    await p.waitForSelector('#factQuery');
    assert.equal(await p.inputValue('#factQuery'),'Тора');
    await p.fill('#factQuery','');
    await p.selectOption('#topic','g2');
    assert.equal(await p.locator('#cards article').count(),await p.evaluate(() => chap.g2.facts.length));
    assert.equal(await p.locator('#shuffle,[href^="#study/"]').count(),0);
    for (const hash of ['facts/atlas','facts/pairs']) {
      await direct(hash);
      await p.waitForSelector('#results .entry');
      assert(!p.url().includes('#facts/'));
    }
    assert.deepEqual(await p.evaluate(() => {
      const ids = (s,context) => articleNames(s,context).map(m => m.id);
      return [
        ids('Тора и Фрейю, Один из богов'), ids('Вали'), ids('Вали',{ids:['valiloki']}),
        ids('Вали',{chapter:'g33'}),ids('Скади',{chapter:'s24'}),
        ids('Скади',{chapter:'g23'}),ids('Эгила',{chapter:'s47'}),
      ];
    }),[['thor','freya'],[],['valiloki'],['vali'],['skadiman'],['skadi'],['egilarcher']]);
    // Source and spoiler projection, including the monogram fallback.
    await visit('person/freya');
    for (const scope of ['s','g']) {
      await p.evaluate(s => {setScope(s); return render();},scope);
      assert.doesNotMatch(await article.textContent(),scope === 'g' ? /Светланов/ : /Гейман/);
      assert.doesNotMatch(await article.textContent(),/Различия в пересказах/);
    }
    await p.evaluate(() => {setScope('all'); S.read=['g2']; setProtection(2);});
    await visit('person/thor');
    assert.doesNotMatch(await article.textContent(),/невест|Фенрир|Эдда|Не перепутай|Как запомнить/);
    assert(await p.evaluate(() => [...root.querySelectorAll('a[href^="#books/"]')].every(a => a.hash.split('/')[1] === 'g2')));
    await p.click('.articleMap');
    await p.waitForSelector('.gtWarning');
    assert.equal(await p.locator('.gtMap').count(),0);
    await p.click('[data-return]');
    await article.waitFor();
    assert.equal(await p.evaluate(() => S.safe),2);
    await p.evaluate(() => { S.read=['g47']; save(); });
    await visit('person/vali');
    assert.match(await p.innerText('.articleTitle'),/сын Одина/);
    await visit('person/valiloki');
    assert.match(await p.innerText('.articleTitle'),/сын Локи/);
    await visit('facts/g33-6');
    assert.equal(await p.locator('.sourceFact').count(),0);
    await p.evaluate(() => {S.read=['g47']; save();});
    await visit('person/sleipnir');
    assert.equal(await article.locator('.articleImage .monogram').count(),1);
    assert.equal(await article.locator('.articleImage button').count(),0);
    const checked = await p.evaluate(() => {
      let count = 0;
      const invalid = [];
      for (const c of CHAPTERS) {
        S.read = [c.id];
        const events = new Set(availableStories().filter(e => e.scenes.length).map(e => e.id));
        for (const e of entities()) {
          person(e.id);
          count++;
          if (root.querySelector('#articlePairs, blockquote') ||
              [...root.querySelectorAll('a[href^="#person/"]')].some(a => !eligible(db[a.hash.split('/')[1]])) ||
              [...root.querySelectorAll('a[href^="#books/"]')].some(a => a.hash.split('/')[1] !== c.id) ||
              [...root.querySelectorAll('a[href^="#facts/"]')].some(a => !a.hash.startsWith('#facts/' + c.id + '-')) ||
              [...root.querySelectorAll('a[href^="#events/"]')].some(a => !events.has(a.hash.split('/')[1])))
            invalid.push(c.id + '/' + e.id);
        }
      }
      return {count,invalid};
    });
    assert.deepEqual(checked.invalid,[]);
    console.log('Protected cards checked one chapter at a time',checked.count);
    await p.evaluate(() => { S.read=[];setProtection(0); });
    const result = await p.evaluate(() => {
      const invalid = [];
      const totals = [];
      for (const scope of ['all','g','s']) {
        S.scope=scope;
        const people = entities();
        totals.push(people.length);
        for (const e of people) {
          person(e.id);
          const foreign = scope === 'g' ? /Светланов/ : scope === 's' ? /Гейман/ : null;
          if (foreign?.test(root.textContent) || !root.querySelector('.lead') ||
            (root.querySelector('.lead').textContent.match(/[.!?]/g) || []).length < 2 ||
            [...root.querySelectorAll('a[href^="#person/"]')].some(a=>!eligible(db[a.hash.split('/')[1]])) ||
            [...root.querySelectorAll('a[href^="#books/"]')].some(a=>!visible(chap[a.hash.split('/')[1]])))
            invalid.push(scope + '/' + e.id);
        }
      }
      S.scope='all';
      return {totals,invalid,pairs:PAIRS.filter(([a,b]) => articlePairs(a).includes('#person/'+b) && articlePairs(b).includes('#person/'+a)).length};
    });
    assert.deepEqual(result,{totals:[277,176,245],invalid:[],pairs:24});
    for (const width of [320,390,768,1280]) {
      await p.setViewportSize({width,height:844});
      await p.evaluate(() => { document.documentElement.dataset.size = 'extra'; });
      for (const hash of ['person/thor','person/jormungandr','person/mjolnir','person/asgard','facts']) {
        await visit(hash);
        assert(await check(),width + ' ' + hash);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Articles, previews, story strip, references, facts, protected view and layouts passed',result);
  } finally { await b.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});
