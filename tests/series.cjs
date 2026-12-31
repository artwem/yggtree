// Check integrated series against the production log without private PNGs.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = file => fs.readFileSync(file, 'utf8');
const env = vm.createContext({ S:{safe:0,scope:'all',read:[]},document:{addEventListener(){}} });
env.window = env;
const run = code => vm.runInContext(code,env);
for (const name of ['data','refs','books-data','gaiman','svetlanov','gaiman-extra','svetlanov-extra','events'])
  run(read(name + '.js'));
const app = read('app.js');
run(app.slice(app.indexOf('const db ='),app.indexOf('function sigil')));
const { availableStories, eventCatalog, chap, pictureDetails, S } =
  run('({availableStories,eventCatalog,chap,pictureDetails,S})');
const all = availableStories();
const log = read('docs/episode-art/07-batches.md');
const queue = [...log.matchAll(/^\| (\d+) \| [^|]+\| \x60([^\x60]+)\x60/gm)].map(m=>m[2]);
assert.equal(queue.length,123);
assert.equal(new Set(queue).size,123);
assert.deepEqual(Array.from(eventCatalog.slice(22,145),e=>e.id),queue,'Stable gallery indices');
const records = new Map(Array.from(log.matchAll(/^### \d+\. \x60([\w-]+)\x60 · (.+)$/gm), m => [m[1],m[2]]));
assert.equal(records.size,queue.length);
const files = JSON.parse(read('sw.js').match(/const SHELL=(.*);/)[1]);
const originals = JSON.parse(read('sw.js').match(/const ORIGINALS=(.*);/)[1]);
const hashes = new Set();
for (const id of queue) {
  const record = records.get(id);
  const e = eventCatalog.find(s => s.id === id);
  assert(e,id);
  const parents = all.filter(s => s.scenes.some(scene => scene.id === id));
  assert.equal(parents.length,1,id);
  assert.equal(parents[0].id,e.storyId || e.id,id);
  assert.equal(e.starId,'art-' + id);
  for (const kind of ['plate','original']) assert(fs.statSync('assets/' + kind + '-v1-' + id + '.webp').size > 1000);
  assert(files.includes('assets/plate-v1-'+id+'.webp'));
  const original = 'assets/original-v1-'+id+'.webp';
  assert(!files.includes(original));
  assert(originals[original]?.sha256,id);
  hashes.add(originals[original].sha256);
  for (const v of e.versions) {
    const cid = v.chapter;
    assert(record?.includes(cid),id + ' ' + record);
    assert(v.facts.every(i => chap[cid].facts[i]),id);
    if (e.beat) {
      assert.equal(record.split(' · ')[0],e.beat,id);
      const ranges = [...record.matchAll(/([gs]\d+) §(\d+)(?:–(\d+))?/g)];
      assert(ranges.some(([,c,a,b=a]) => c===cid && +a<=v.paragraphs[0] && v.paragraphs[0]<=+b),id);
      assert(v.paragraphs[0] > 0 && v.story && v.paragraphs.every(Number.isInteger),id);
    } else assert(v.facts.length,id);
    Object.assign(S,{scope:cid[0],safe:2,read:[cid]});
    const find = () => availableStories().flatMap(s => s.scenes).find(s => s.id === id);
    const scene = find();
    assert(scene,id);
    assert.equal(scene.marks.length,Object.keys(e.marks).length,id);
    assert.equal(scene.details.length,Object.keys(pictureDetails[id] || {}).length,id);
    const points = [...scene.marks,...scene.details].map(m => m.point);
    for (const [i,[x,y]] of points.entries()) {
      assert(x>0 && x<100 && y>0 && y<100,id);
      for (const [a,b] of points.slice(i+1))
        assert(Math.hypot((x-a)*3,(y-b)*2) >= 26,id+' overlapping markers');
    }
    S.read = [];
    assert(!find(),id);
    Object.assign(S,{safe:0,scope:cid[0] === 's' ? 'g' : 's'});
    const other = find();
    if (e.versions.length === 1) assert(!other,id);
    else assert(other && other.versions.every(a=>a.chapter[0]===S.scope),id);
  }
}
assert.equal(hashes.size,queue.length);
const battle = all.find(s=>s.id==='ragnarok').scenes.map(s=>s.id);
assert(battle.includes('horn-call') && battle.indexOf('horn-call') < battle.indexOf('ragnarok'));
assert.deepEqual(Array.from(battle.slice(-2)).sort(),['fallen-sword','world-fire']);
console.log(queue.length,'distinct scenes from 07,',records.size,'production notes');
for (const [chapter, own, hidden] of [
  ['g44','world-fire','fallen-sword'],['s22','fallen-sword','world-fire'],
]) {
  Object.assign(S,{scope:'all',safe:2,read:[chapter]});
  const story = availableStories().find(s=>s.id==='ragnarok');
  const ids = story.scenes.map(s=>s.id);
  assert(ids.includes(own) && !ids.includes(hidden),chapter);
  assert.equal(ids.indexOf('swordless-freyr') < ids.indexOf('nine-steps'),chapter==='g44');
  assert.equal(ids.includes('vidar-revenge'),chapter==='g44');
  assert.equal(ids.includes('seer-vision'),chapter==='s22');
  assert.equal(ids.includes('bridge-break'),chapter==='g44');
}
Object.assign(S,{scope:'all',safe:2,read:['g11']});
assert(!availableStories().some(s=>s.id==='ragnarok'));
assert.deepEqual(Array.from(all.find(s=>s.id==='wings').scenes,s=>s.id),['feather-work','wings','archer-ruse']);
const blank = all.filter(s => !s.scenes.length);
console.log(all.length,'stories,',blank.length,'without art:',blank.map(s => s.id).join(' '));
