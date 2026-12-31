'use strict';
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = path => fs.readFileSync(path,'utf8');
const env = vm.createContext({S:{safe:0,scope:'all',read:[]},document:{addEventListener(){}}});
env.window = env;
const run = code => vm.runInContext(code,env);
for (const name of ['data','refs','books-data','gaiman','svetlanov','gaiman-extra','svetlanov-extra','events']) run(read(name+'.js'));
const app = read('app.js');
run(app.slice(app.indexOf('const db ='),app.indexOf('function sigil')));
const {storyCycles, availableStories, eventCatalog, chap, db, S} = run('({storyCycles, availableStories, eventCatalog, chap, db, S})');
const chapters = fs.existsSync('work/chapters.json') && JSON.parse(read('work/chapters.json'));
const catalogue = [...read('docs/episode-art/01-catalog.md').matchAll(/^\| [*]*`([^`]+)`\** \|/gm)].map(m=>m[1]);
const scripts = [...read('docs/episode-art/04-scenes.md').matchAll(/^\| `([^`]+)` · ([a-z-]+) · /gm)];
const all = availableStories(), entries = storyCycles.flatMap(c=>c.stories);
const keys = Array.from(entries.flatMap(e=>e.beats.map(b=>b[0])));
assert.deepEqual(keys.sort(),catalogue.sort());
for (const [,frame,key] of scripts) assert(keys.includes(key),frame);
assert.equal(new Set(all.map(e=>e.id)).size,entries.length);
assert.equal(all.flatMap(e=>e.scenes).length,eventCatalog.length);
for (const e of all) {
  assert(e.lines.length && e.lines.every(Boolean) && e.title && e.theme && e.cycle,e.id);
  for (const v of e.versions) {
    assert(Object.keys(v.roles).length,e.id+' '+v.chapter);
    for (const id of [...Object.keys(v.roles),...v.objects,...v.places]) {
      assert(db[id] && env.REFS[id].some(([chapter])=>chapter===v.chapter),id);
    }
    for (const p of v.paragraphs) assert(p>0 && (!chapters || chapters[v.chapter][p-1]?.trim()), v.chapter+' '+p);
    for (const f of v.facts) assert(chap[v.chapter].facts[f],v.chapter);
  }
}
assert(all.find(e=>e.id==='ragnarok').differences);
for (const c of Object.values(chap)) {
  Object.assign(S,{scope:c.book,safe:2,read:[c.id]});
  const list = availableStories();
  for (const e of list) {
    assert(!e.differences && e.versions.every(v=>v.chapter===c.id),e.id);
    for (const scene of e.scenes) assert(scene.versions.every(v=>v.chapter===c.id));
    if (c.id==='s17') assert(!JSON.stringify(e).includes('котёл'));
    if (c.id==='s7' && ['ash','wisdom'].includes(e.id)) assert.equal(e.scenes.length,0);
    if (c.id==='g44') assert(!e.lines.join(' ').includes('Сурт гибнет'));
    if (c.id==='s22') assert(!e.lines.join(' ').includes('Живой Сурт'));
  }
  S.scope = c.book==='g'?'s':'g';
  assert.equal(availableStories().length,0);
}
Object.assign(S,{scope:'all',read:[]});
assert.equal(availableStories().length,0);
console.log(storyCycles.length,'cycles,',all.length,'stories,',keys.length,'beats,',scripts.length,'scripts,',
  all.flatMap(e=>e.versions).length,'accounts,',eventCatalog.length,'paintings. Paragraphs checked:',!!chapters);
