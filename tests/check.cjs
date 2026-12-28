const fs = require('node:fs'),
  assert = require('node:assert/strict');
global.window = global;
const alpha = ['data', 'refs', 'books-data', 'gaiman', 'svetlanov', 'gaiman-extra', 'svetlanov-extra'];
for (const name of alpha) if (fs.existsSync(name + '.js')) require('../' + name + '.js');
const paras =
  fs.existsSync('work/chapters.json') && JSON.parse(fs.readFileSync('work/chapters.json', 'utf8'));
const ids = new Set(DATA.map((e) => e.id)),
  chapters = new Set(CHAPTERS.map((c) => c.id)),
  questions = new Set();
assert.equal(ids.size, DATA.length);
assert.equal(chapters.size, 61);
function valid(id, p) {
  assert(chapters.has(id) && Number.isInteger(p) && p > 0, id + ' §' + p);
  if (paras) assert(paras[id][p - 1]?.trim(), id + ' §' + p);
}
for (const e of DATA) {
  for (const i of [...e.parents, ...e.partners, ...e.links.map(([k, a]) => a)]) assert(ids.has(i), i);
  for (const [id, p] of REFS[e.id] || []) valid(id, p);
}
for (const c of CHAPTERS) {
  assert(c.summary && c.title, c.id);
  for (const f of c.facts) {
    valid(c.id, f.p);
    assert(f.text && f.q && f.answer && f.wrong.length === 3 && f.wrong.every(Boolean), f.q);
    assert.equal(
      new Set([f.answer, ...f.wrong].map((x) => x.toLowerCase().replaceAll('ё', 'е'))).size,
      4,
      f.q,
    );
    assert(!questions.has(c.id + f.q), c.id + f.q);
    questions.add(c.id + f.q);
  }
}
console.log(
  ids.size,
  'entities,',
  chapters.size,
  'chapters,',
  questions.size,
  'story questions,',
  Object.values(REFS).flat().length,
  'references',
);
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync(
  'docs/coverage.md',
  [
    '# Охват книг',
    '',
    'Глава | Карточки с упоминаниями | Факты с вопросами',
    '---|---:|---:',
    ...CHAPTERS.map((c) =>
      [
        c.id + ' · ' + c.title,
        Object.values(REFS).filter((a) => a.some(([id]) => id === c.id)).length,
        c.facts.length,
      ].join(' | '),
    ),
  ].join('\n') + '\n',
);
