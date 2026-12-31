// Standalone history and layer contract. No service worker, artwork or profile required.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage({viewport:{width:320,height:640}, reducedMotion:'reduce'});
    p.setDefaultTimeout(4000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('http://localhost/**', route => route.fulfill({contentType:'text/html', body:`
      <header id="masthead"><div class="wrap row"><a class="brand">YGGTREE</a><a id="pageBack">←</a>
      <b id="pageTitle"></b><nav id="nav"></nav><div class="tools row"><button id="discover">?</button>
      <a id="savedLink" href="#saved">☆</a></div></div></header>
      <main id="root"></main><dialog id="viewer"></dialog><div id="toast"></div>
      <script>
      const $=s=>document.querySelector(s), root=$('#root'), S={scope:'all'}, icon=()=>'', esc=String;
      const treeFilter=()=>S.scope, saveForest=()=>{}, enableTabTaps=()=>{};
      const visuals={screen(){},immersive(){}};
      const recentQueries=value=>window.lastQuery=value;
      const searchAtlas=async(out,text)=>out.innerHTML=text?'<a href="#person/thor">Тор</a>':'';
      function drawPage(id,extra,page) {
        root.innerHTML='<a href="#person/thor">Узнать больше</a><button id="preview">Справка</button>';
        $('#preview').onclick=()=>atlasNav.open('detail',{id:1});
      }
      </script>`}));
    await p.goto('http://localhost/');
    await p.addStyleTag({path:'app.css'});
    await p.addStyleTag({path:'shell.css'});
    await p.addStyleTag({content:'[hidden]{display:none !important}'});
    for (const file of ['navigation.js','panels.js']) await p.addScriptTag({path:file});
    await p.evaluate(() => {
      atlasNav.layer('detail', ({id})=>{
        const el = sheet('Данные', '<button id="next">'+id+'</button><a href="#events/test">История</a>');
        el.querySelector('#next').onclick=()=>atlasNav.open('detail',{id:id+1});
      });
      document.querySelector('#discover').onclick=()=>openSearch();
      return atlasNav.start();
    });
    const check = (selector, value) => p.waitForFunction(([s,v])=>document.querySelector(s)?.textContent===v,[selector,value]);
    const focus = s => p.waitForFunction(sel=>document.activeElement.matches(sel),s);
    assert.deepEqual(await p.locator('#nav a').allTextContents(),['Атлас','Древо','События','Ещё']);
    await p.click('#discover');
    const before = await p.evaluate(()=>history.length);
    await p.locator('#sheet input').pressSequentially('тор');
    assert.equal(await p.evaluate(()=>history.length),before);
    await p.click('#sheet a');
    assert.equal(await p.evaluate(()=>window.lastQuery),'тор');
    await p.click('#preview');
    await p.click('#next');
    await check('#next','2');
    assert.equal(await p.locator('dialog[open]').count(),1);
    await p.click('#sheet a');
    await p.click('#pageBack');
    await check('#next','2');
    await p.goBack();
    await check('#next','1');
    await focus('#next');
    await p.keyboard.press('Escape');
    await focus('#preview');
    await p.goBack();
    await focus('#sheet a');
    assert.equal(await p.inputValue('#sheet input'),'тор');
    await p.keyboard.press('Escape');
    await focus('#discover');
    await p.click('#nav a[href="#tree"]');
    await p.evaluate(()=>atlasNav.patch({tree:{z:3}}));
    await p.click('#nav a[href="#events"]');
    await p.click('#nav a[href="#tree"]');
    assert.equal(await p.evaluate(()=>history.state.tree.z),3);
    await p.click('#nav a[href="#tree"]');
    assert.equal(await p.evaluate(()=>history.state.tree),undefined);
    assert.deepEqual(errors,[]);
    console.log('Navigation contract passed');
  } finally { await b.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
