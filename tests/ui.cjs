const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const server=require('node:http').createServer((req,res)=>{
 let file=req.url.split('?')[0].replace(/^\/yggtree\//,'')||'index.html';
 if(!/^(?:assets\/)?[a-z0-9-]+\.(?:html|css|js|webp|svg|png|webmanifest)$/.test(file)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
 const mime={js:'application/javascript',css:'text/css',html:'text/html',webmanifest:'application/manifest+json',svg:'image/svg+xml'};
 const ext=file.split('.').pop();res.setHeader('content-type',mime[ext]||'image/'+ext);
 res.end(fs.readFileSync(file))
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const b=await chromium.launch();
 try{
 const p=await b.newPage({viewport:{width:1280,height:900}});
 const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e)});
 await p.goto(process.env.YGG_URL||'http://127.0.0.1:'+server.address().port+'/yggtree/');
 await p.waitForFunction(()=>navigator.serviceWorker.controller,null,{timeout:20000});
 await p.screenshot({path:'work/home.png'});
 console.log(await p.evaluate(()=>[DATA.length,PAIRS.length,CHAPTERS.length,allFacts().length,studyStats(),trainingCount(),matches('Тир').map(e=>e.name).slice(0,4)]));
 for(let width of [390,1100]){
 await p.setViewportSize({width,height:820});
 for(const page of ['home','people','person/odin','person/loki/links','books','books/g16','facts','facts/pairs','study','study/daily','study/routes','study/stats','tree','tree/family/loki','tree/branches','tree/graph','tree/path','tree/time','settings','saved']){
 await p.evaluate(s=>go(...s.split('/')),page);
 await p.waitForTimeout(100);
 let [excess,len]=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('main').innerText.length]);
 assert(excess<=1&&len>=5,[page,width,excess,len].join(' '));
 if(width===390&&['home','study','books','tree','person/odin'].includes(page))await p.screenshot({path:'work/mobile'+page.split('/')[0]+'.png'})
 }}
 await p.goto(p.url().split('#')[0]+'#home');
 await p.locator('#query').fill('Мйольнир');
 await p.locator('#results a[href="#person/mjolnir"]').click();
 await p.locator('[data-list="stars"]').click();
 await p.locator('#scope').selectOption('s');
 assert.equal(await p.locator('main h1').innerText(),'Мйольнир');
 await p.locator('#scope').selectOption('all');
 await p.locator('#nav [href="#books"]').click();
 await p.locator('[data-book-action="read:g16"]').click();
 await p.locator('[href="#settings"]').click();
 await p.locator('[name=safe][value="2"]').check();
 assert(await p.evaluate(()=>allFacts().every(f=>f.c.id==='g16')));
 await p.context().setOffline(true);await p.reload();
 await p.waitForSelector('#dump');
 assert(await p.evaluate(()=>S.stars.includes('mjolnir')&&S.safe===2&&S.read.includes('g16')));
 await p.locator('[name=safe][value="0"]').check();
 await p.locator('#nav [href="#study"]').click();
 await p.getByText('Тренировка дня · 10',{exact:true}).click();
 await p.getByText('Не помню',{exact:true}).click();
 await p.getByText('Далее',{exact:true}).click();
 assert.equal(await p.evaluate(()=>studyStats().due),1);
 await p.locator('.brand').click();
 await p.waitForSelector('.hero');
 assert.deepEqual(errors,[]);
 console.log('Navigation, layouts, search, edition, strict filter, saved data, offline reload and daily review OK');
 }finally{server.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
