// Run the actual UI's data projection and training generator without a browser.
const assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm');
const context = vm.createContext({
  document: { addEventListener() {} },
  S: { read: [], scope: 'all', safe: 0 },
});
context.window = context;
for (const file of [
  'data',
  'refs',
  'books-data',
  'gaiman',
  'svetlanov',
  'gaiman-extra',
  'svetlanov-extra',
  'events',
  'atlas',
  'tree',
  'discovery',
  'app',
  'study',
]) {
  let s = fs.readFileSync(file + '.js', 'utf8');
  if (file === 'app') s = s.slice(s.indexOf('const db ='), s.indexOf('function toggle('));
  if (file === 'study')
    s = s.replace('window.trainingCount =', 'window.inspectBank=build; window.trainingCount =');
  vm.runInContext(s, context, { filename: file + '.js' });
}
const { KIN, DATA, REFS, RESIDENTS, CHAPTERS, S } = context;
const byId = Object.fromEntries(DATA.map((e) => [e.id, e]));
const paras =
  fs.existsSync('work/chapters.json') && JSON.parse(fs.readFileSync('work/chapters.json', 'utf8'));
const valid = (book, [c, p]) => {
  assert(
    CHAPTERS.some((x) => x.id === c && x.book === book),
    c,
  );
  assert(Number.isInteger(p) && p > 0);
  if (paras) assert(paras[c][p - 1]?.trim(), c + ':' + p);
};
const { catalog, themes, links, separateScenes } = vm.runInContext(
  '({catalog:eventCatalog, themes:eventThemes, links:eventLinks, separateScenes})', context);
assert(catalog.length >= 34);
for (const key of ['id','image','starId'])
  assert.equal(new Set(catalog.map(e => e[key])).size,catalog.length);
const chaptersByEvent = new Map();
for (const e of catalog) {
  assert(/^[a-z0-9_-]+$/.test(e.id) && e.title && themes[e.theme]);
  const file = /^sagas-[0-5]$/.test(e.image) ? 'sagas' : e.image === 'baldr' ? 'baldr' : separateScenes.has(e.image) ? 'plate-v1-' + e.image : 'scene-' + e.image;
  assert(fs.existsSync('assets/' + file + '.webp'));
  assert.equal(e.starId,catalog.indexOf(e) < 19 ? e.versions[0].chapter : 'art-' + e.id);
  for (const [id,point] of Object.entries(e.marks)) {
    assert(e.versions.every(v => v.roles[id]),e.id + '/' + id);
    assert(point.length === 2 && point.every(x => Number.isFinite(x) && x > 0 && x < 100));
  }
  for (const v of e.versions) {
    const cid = v.chapter, c = CHAPTERS.find(c => c.id === cid);
    assert(c,cid);
    if (!chaptersByEvent.has(cid)) chaptersByEvent.set(cid,new Set());
    assert(!chaptersByEvent.get(cid).has(e.id));
    chaptersByEvent.get(cid).add(e.id);
    assert(v.story && v.paragraphs.length);
    if (e.beat) {
      // A scene may start or end the story, or have no dedicated study fact.
      const {entry,index} = vm.runInContext('beatsByKey',context).get(e.beat);
      assert.equal(entry.id,e.storyId);
      assert(entry.beats[index][2][cid]);
      for (const [offset,text] of [[-1,v.before],[1,v.after]]) {
        const neighbor = entry.beats[index+offset];
        assert.equal(text,neighbor?.[2][cid] ? neighbor[1] : '');
      }
      assert.deepEqual([...v.facts], Array.from(c.facts.keys()).filter(i=>v.paragraphs.includes(c.facts[i].p)));
    } else assert(v.before && v.after && v.facts.length);
    for (const p of v.paragraphs) valid(c.book,[cid,p]);
    for (const i of v.facts) assert(c.facts[i],cid + '-' + i);
    for (const id of [...Object.keys(v.roles),...v.places,...v.objects]) {
      assert(byId[id] && REFS[id].some(([chapter]) => chapter === cid),cid + '/' + id);
    }
    Object.assign(S,{scope:c.book, safe:2, read:[cid]});
    const projected = vm.runInContext('availableEvents()',context);
    const selected = projected.find(item => item.id === e.id);
    assert(selected,e.id);
    assert(projected.every(item => item.versions.length === 1 && item.versions[0].chapter === cid));
    assert.equal(selected.marks.length,Object.keys(e.marks).length);
  }
}
assert(chaptersByEvent.size >= 41);
for (const [a,p,b,q,label,from,to] of links) {
  assert(label && chaptersByEvent.has(a) && chaptersByEvent.has(b));
  assert(from !== to && chaptersByEvent.get(a).has(from) && chaptersByEvent.get(b).has(to));
  valid(a[0],[a,p]);
  valid(a[0],[b,q]);
}
valid('s',['s7',5]);
const { plateNotes, companions, peoples, worldPoints, imageChapters, atlasItems, hasPlate, plateFile } =
  vm.runInContext('({plateNotes,companions,peoples,worldPoints,imageChapters,atlasItems,hasPlate,plateFile})',context);
assert.equal(Object.keys(worldPoints).length,9);
assert.equal(Object.keys(plateNotes).length,8);
assert.equal(Object.keys(peoples).length,7);
for (const [id,rows] of Object.entries({...plateNotes,...peoples})) {
  assert(byId[id]);
  for (const [c,p,...rest] of rows) {
    valid(c[0],[c,p]);
    for (const who of rest.at(-1).split(' ')) assert(byId[who],who);
  }
}
for (const [who,ids,c,p] of companions) {
  assert(byId[who],who);
  valid(c[0],[c,p]);
  for (const id of ids.split(' ')) assert(byId[id],id);
}
for (const [id,chapters] of Object.entries(imageChapters)) {
  assert(byId[id]);
  for (const c of chapters.split(' ')) assert(CHAPTERS.some(x=>x.id===c));
}
const shell = JSON.parse(fs.readFileSync('sw.js','utf8').match(/const SHELL=(.*);/)[1]);
for (const id of ['tree',...separateScenes,...DATA.filter(hasPlate).map(e=>e.id)]) {
  assert(shell.includes(plateFile(id)),id);
  assert(!shell.includes(plateFile(id,true)));
  for (const full of [true,false]) assert(fs.statSync(plateFile(id,full)).size > 1000);
}
for (const scope of ['all','g','s']) for (const safe of [0,1,2]) {
  for (const read of [[],['g17','s34','s7']]) {
    Object.assign(S,{scope,safe,read});
    for (const kind of ['items','worlds','portraits','creatures']) {
      const items = atlasItems(kind);
      if (safe && !read.length) assert.equal(items.length,0);
      for (const {id} of items) {
        const allowed = c => (scope==='all'||scope===c[0]) && (!safe || read.includes(c));
        assert(REFS[id].some(([c])=>allowed(c)),id);
        if (safe && imageChapters[id]) assert(imageChapters[id].split(' ').some(allowed));
      }
    }
  }
}
Object.assign(S,{scope:'all',safe:0,read:[]});
console.log(catalog.length,'paintings,',catalog.flatMap(e => e.versions).length,'accounts,',links.length,'event links checked');
for (const [id, label, ...refs] of vm.runInContext('clues', context)) {
  assert(byId[id] && label && refs.length);
  for (const [c, p] of refs) valid(c[0], [c, p]);
}
for (const [layer, a, b, forward, reverse, ...refs] of vm.runInContext('documented', context)) {
  assert(byId[a] && byId[b] && forward && reverse && refs.length, layer + '/' + a + '/' + b);
  for (const [c, p] of refs) valid(c[0], [c, p]);
}
for (const book of ['g', 's']) {
  const k = KIN[book];
  for (const table of ['parents', 'partners', 'married', 'links']) {
    for (const [a, rows] of Object.entries(k[table]))
      for (const [b, values] of Object.entries(rows)) {
        for (const i of [a, b]) assert(byId[i] && REFS[i].some(([c]) => c[0] === book), book + ' ' + i);
        assert.notEqual(a, b);
        valid(book, values.slice(-2));
        if (table !== 'parents') assert(k[table][b]?.[a], [book, table, a, b].join(' '));
      }
  }
  for (const values of Object.values(k.evidence)) values.forEach((src) => valid(book, src));
  for (const [i, [world, c, p]] of Object.entries(RESIDENTS[book])) {
    assert(byId[i] && byId[world]?.kind === 'Места', i);
    valid(book, [c, p]);
  }
}
for (const scope of ['all', 'g', 's']) {
  S.scope = scope;
  const { records } = context.kinship();
  const edges = (id, k) => (records.get(id) || []).filter(([l]) => l === k).map((r) => r[1]);
  function visit(i, path = []) {
    assert(!path.includes(i), path.join(' → '));
    for (const p of edges(i, 'Родитель')) {
      assert(edges(p, 'Ребёнок').includes(i));
      visit(p, [...path, i]);
    }
  }
  for (const e of DATA) {
    visit(e.id);
    for (const [k, i, src] of records.get(e.id) || []) {
      assert(src.length && src.every(([c]) => scope === 'all' || scope === c[0]));
      if (k === 'Родитель') assert(e.parents.includes(i));
    }
  }
  assert(!edges('ullr', 'Родитель').includes('thor'));
  assert(!edges('bergelmir', 'Родитель').includes('thrudgelmir'));
  assert(edges('thor', 'Родитель').includes('odin'));
  const { questions } = context.inspectBank();
  const keys = new Set(),
    modes = new Set();
  for (const q of questions) {
    modes.add(q.mode);
    assert(!keys.has(q.key), q.key);
    keys.add(q.key);
    if (q.ch) valid(q.ch[0], [q.ch, q.p]);
    if (q.options) {
      assert(q.options.includes(q.answer), q.key);
      if (q.mode === 'find') {
        assert(q.marks.length >= 2 && q.marks.some(m => m.id === q.target), q.key);
        assert.equal(q.options.length, q.marks.length, q.key);
      } else assert.equal(q.options.length, q.pair ? 2 : 4, q.key);
      assert.equal(
        new Set(q.options.map((x) => x.toLowerCase().replaceAll('ё', 'е'))).size,
        q.options.length,
        q.key,
      );
    }
    if (q.mode === 'truth') assert(q.answer !== q.falseAnswer);
    if (q.mode === 'order') {
      assert.equal(new Set(q.events.map((f) => f.text)).size, 3);
      if (q.ch) assert(q.events[0].p < q.events[1].p && q.events[1].p < q.events[2].p);
    }
    if (q.mode === 'family') {
      const [grand, parent, child] = q.ids;
      assert(edges(child, 'Родитель').includes(parent) && edges(parent, 'Родитель').includes(grand), q.key);
      assert.equal(q.answer, q.chain[1]);
    }
    if (q.mode === 'link') {
      const [a, b] = q.ids;
      assert(q.proof.length > 0 && records.get(a).some((r) => r[1] === b && r[0] === q.key.split('.')[2]));
      assert(q.proof.every(([c]) => scope === 'all' || c[0] === scope));
    }
  }
  assert.deepEqual(modes, new Set(['quiz','hint','back','match','odd','order','truth','link',
    'portrait','scene','world','item','find','family']));
  console.log(
    scope,
    questions.length,
    'questions checked,',
    questions.filter((x) => x.mode === 'link').length,
    'sourced family questions',
  );
}
S.scope = 'all';
S.safe = 2;
S.read = ['g16'];
assert(context.inspectBank().questions.every((q) => q.ch === 'g16'));
for (const rows of context.kinship().records.values())
  for (const [, i, src] of rows)
    assert(
      src.every(([c]) => c === 'g16'),
      i,
    );
