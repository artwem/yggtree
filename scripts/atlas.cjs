// Rebuild the editorial inventory after regenerating sw.js. No EPUB input.
const fs = require('node:fs'), vm = require('node:vm');
const read = file => fs.readFileSync(file,'utf8');
const env = vm.createContext({S:{scope:'all',safe:0,read:[]}});
env.window = env;
for (const name of ['data','refs','books-data','events','atlas','app']) {
  let src = read(name + '.js');
  if (name === 'app') src = src.slice(src.indexOf('const db ='),src.indexOf('function sigil'));
  vm.runInContext(src,env);
}
const { separateScenes, eventCatalog, artwork, hasPlate, plateFile, categories, atlasItems, imageChapters } =
  vm.runInContext('({separateScenes, eventCatalog, artwork, hasPlate, plateFile, categories, atlasItems, imageChapters})',env);
const shell = JSON.parse(read('sw.js').match(/const SHELL=(.*);/)[1]);
const size = f => fs.statSync(f).size;
const total = files => files.reduce((n,f) => n + size(f),0);
function measure(file) {
  const b = fs.readFileSync(file);
  const x = b.toString('ascii',12,16) === 'VP8X';
  return { file, width:x ? b.readUIntLE(24,3)+1 : b.readUInt16LE(26),
    height:x ? b.readUIntLE(27,3)+1 : b.readUInt16LE(28), bytes:b.length };
}
function reference(id) {
  const sprite = artwork.get(({tanngrisnir:'goats',tanngnjostr:'goats',muninn:'huginn'})[id] || id);
  return sprite ? { ...measure('assets/'+sprite.sheet+'.webp'), cell:sprite.i } : null;
}
const entries = [], originals = new Set();
function add(id,object,caption,sources,model,mandatory,optional,rule,check) {
  if (!shell.includes(mandatory.file)) throw Error(mandatory.file);
  if (optional) originals.add(optional.file);
  entries.push({id,object,caption,sources,model,mandatory,optional,rule,check});
}
for (const e of env.DATA) {
  const ref = reference(e.id);
  if (ref) add('sprite/'+e.id,e.id,e.name,env.REFS[e.id],e.id,ref,null,'eligible','Сохранено · сетка 5×5');
  if (hasPlate(e)) add('v1/'+e.id,e.id,e.name,env.REFS[e.id],e.id,measure(plateFile(e.id)),
    measure(plateFile(e.id,true)),'imageKnown · '+(imageChapters[e.id] || 'по указателю'),'Принято · сверка композиции');
}
add('v1/tree','yggdrasil','Иггдрасиль',env.REFS.yggdrasil,'ash',measure(plateFile('tree')),
  measure(plateFile('tree',true)),'Доступен хотя бы один мир · точки по фильтру','Принято · девять областей');
for (const e of eventCatalog) {
  const sheet = e.image.startsWith('sagas-');
  const fresh = separateScenes.has(e.image);
  const file = fresh ? plateFile(e.image) : 'assets/'+(sheet?'sagas':e.image==='baldr'?'baldr':'scene-'+e.image)+'.webp';
  add(e.image,e.id,e.title,e.versions.map(v=>[v.chapter,...v.paragraphs]),
    ['baldr',...Object.keys(e.marks)],{...measure(file),cell:sheet?Number(e.image.at(-1)):undefined},
    fresh ? measure(plateFile(e.image,true)) : null,'availableEvent · '+e.starId,
    fresh?'Принято · полный размер и телефон':'Сохранено · этап 04');
}
const chapters = env.CHAPTERS.map(c=>({id:c.id,title:c.title,
  scene:eventCatalog.find(e=>e.versions.some(v=>v.chapter===c.id))?.id || null,
  entities:env.DATA.filter(e=>env.REFS[e.id]?.some(([id])=>id===c.id)).map(e=>e.id)}));
const coverage = Object.fromEntries(Object.keys(categories).map(k=>[k,atlasItems(k).length]));
const stats = {coverage, chapters:chapters.length, mandatoryFiles:shell.length,mandatoryBytes:total(shell),
  thumbnailsBytes:total(shell.filter(f=>f.includes('plate-v1-'))),optionalFiles:originals.size,optionalBytes:total([...originals])};
console.log(stats);
fs.writeFileSync('docs/plan/05-register.json',JSON.stringify({stats,chapters,entries},null,2)+'\n');
