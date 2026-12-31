'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const context = vm.createContext({ document: { addEventListener() {} }, assert, console, S: { read: [], safe: 2, scope: 'all' } });
context.window = context;
for (const name of ['data', 'refs', 'books-data', 'gaiman', 'svetlanov', 'gaiman-extra',
  'svetlanov-extra', 'events', 'tree', 'great']) {
  vm.runInContext(fs.readFileSync(name + '.js', 'utf8'), context, { filename: name + '.js' });
}
vm.runInContext(`
const db = Object.fromEntries(DATA.map(e => [e.id, e]));
const chap = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const nameOf = e => (S.scope === 's' && e.s) || e.name;
const norm = v => v.toLowerCase().replaceAll('ё', 'е');
const inBook = c => S.scope === 'all' || c.book === S.scope;
const esc = s => s;
const kin = new Set(['parent', 'pair', 'kin']);
for (const scope of ['all', 's', 'g']) {
  S.scope = scope;
  const nodes = new Map(DATA.filter(e => ['Боги','Великаны','Существа','Герои'].includes(e.kind)
    && (scope === 'all' || REFS[e.id]?.some(([c]) => inBook(chap[c]))))
    .map(e => [e.id, { e, links: [] }]));
  const edges = greatGraph(nodes, kinship(false));
  const families = greatFamilies(nodes);
  const volsung = families.find(f => f.id === 'volsung');
  if (scope === 'g') assert(!volsung);
  else {
    const branch = greatFocus(nodes, edges, kin, 'volsung', '', volsung, 2);
    assert(branch.connected.has(nodes.get('sigurd')));
    assert(greatMatches([], families, 'род Вольсунгов', false).includes('data-branch="volsung"'));
    assert(volsung.terms.includes('вольсунгов'));
    assert(volsung.levels[1].includes('sigmund'));
    assert(volsung.levels[2].includes('sigurd'));
  }
  for (const {links} of nodes.values())
    for (const link of links) {
      assert(edges.has(link.key));
      assert(link.proof.every(([c,p]) => inBook(chap[c]) && p > 0));
    }
  const family = depth => greatFocus(nodes, edges, kin, 'odin', '', null, depth);
  assert(family(2).connected.size > family(1).connected.size);
  const twoSteps = greatFocus(nodes, edges, kin, 'thor', 'bor', null, 1);
  assert.equal(twoSteps.visible.size, 2);
  assert.equal(twoSteps.connected.size, 3);
  assert(!greatFocus(nodes, edges, kin, 'thor', 'jormungandr', null, 1).visible.size);
  const route = greatPath(nodes, 'thor', 'odin', kin);
  assert.equal(route.length, 1);
  assert.equal(route[0].role, 'Родитель');
  assert(greatGenerations(nodes, 'thor', 'Родитель').length >= 3);
  assert.equal(greatPath(nodes, 'thor', 'odin', new Set()), null);
  assert.equal(greatPath(nodes, 'thor', 'jormungandr', kin), null);
  assert.equal(greatPath(nodes, 'thor', 'jormungandr', new Set(['foes'])).length, 1);
  assert.equal(S.safe, 2);
  assert.equal(S.read.length, 0);
  console.log(scope, nodes.size, 'portraits,', edges.size, 'edges,', families.length, 'families');
}
`, context);
