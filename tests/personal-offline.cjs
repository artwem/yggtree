const fs = require('node:fs');
const http = require('node:http');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');

// Build in memory to keep the released worker untouched during integration.
const worker = require('../scripts/episode-art-offline.cjs')();
let fail = true;
const downloads = [];
const server = http.createServer((req,res)=>{
  const path = req.url.split('?')[0].slice(1) || 'index.html';
  if (!/^(assets\/)?[\w-]+\.(js|css|html|woff2|webp|svg|png|webmanifest)$/.test(path) || !fs.existsSync(path))
    return res.writeHead(404).end();
  if (req.headers['x-yggtree-download']) {
    downloads.push(path);
    if (fail && downloads.length === 3) return res.writeHead(503).end();
  }
  const type = path.split('.').pop();
  res.setHeader('content-type',({js:'application/javascript',css:'text/css',html:'text/html',
    svg:'image/svg+xml',woff2:'font/woff2',webmanifest:'application/manifest+json'})[type] || 'image/' + type);
  res.end(path === 'sw.js' ? worker : fs.readFileSync(path));
});

(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({viewport:{width:320,height:640}});
    const url = 'http://127.0.0.1:' + server.address().port + '/#offline';
    const errors = [];
    context.on('weberror',e=>errors.push(e.error().message));
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    await page.goto(url);
    await page.getByText('Атлас готов к работе офлайн').waitFor();
    await page.getByText(/Портреты.*доступны/).waitFor();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth));
    await page.evaluate(()=>{
      const prompt = new Event('beforeinstallprompt',{cancelable:true});
      prompt.prompt = async () => { window.prompted = true; };
      dispatchEvent(prompt);
    });
    await page.getByRole('button',{name:'Установить атлас'}).click();
    assert(await page.evaluate(()=>window.prompted));
    await page.getByText('Скачать всю коллекцию').click();
    await page.getByText(/Загрузка прервана/).waitFor();
    fail = false;
    await page.getByText(/Продолжить загрузку|Повторить загрузку/).click();
    await page.getByText('Все оригиналы доступны офлайн.').waitFor();
    assert.equal(downloads.filter(file=>file===downloads[0]).length,1);
    assert.equal(downloads.filter(file=>file===downloads[2]).length,2);
    await page.close();
    await context.setOffline(true);
    const cold = await context.newPage();
    cold.setDefaultTimeout(10000);
    cold.on('dialog',d=>d.accept());
    await cold.goto(url);
    await cold.getByText('Все оригиналы доступны офлайн.').waitFor();
    await cold.getByText('Удалить загруженные оригиналы').click();
    await cold.getByText('Загруженные оригиналы удалены.').waitFor();
    await cold.getByText('Атлас готов к работе офлайн').waitFor();
    assert.deepEqual(errors,[]);
    console.log('Offline base, simulated installation prompt, interruption, resume, cold start and removal OK');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
