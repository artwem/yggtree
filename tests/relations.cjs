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
  'tree',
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
      assert.equal(q.options.length, q.pair ? 2 : 4, q.key);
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
    if (q.mode === 'link') {
      const [a, b] = q.ids;
      assert(q.proof.length > 0 && records.get(a).some((r) => r[1] === b && r[0] === q.key.split('.')[2]));
      assert(q.proof.every(([c]) => scope === 'all' || c[0] === scope));
    }
  }
  assert.equal(modes.size, 8);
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
