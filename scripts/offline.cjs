// Run before publishing. Only these files belong to the offline application.
const fs = require('node:fs'),
  crypto = require('node:crypto');
const shell = [
  'index.html',
  'manifest.webmanifest',
  'app.css',
  'study.css',
  'books.css',
  'app.js',
  'discovery.js',
  'events.js',
  'atlas.js',
  ...fs.readdirSync('assets').filter(file => /^plate-v1-[a-z]+\.webp$/.test(file)).sort().map(file => 'assets/' + file),
  'collection.js',
  'visual.js',
  'visual.css',
  'assets/sagas.webp',
  'assets/baldr.webp',
  ...['ash', 'wall', 'mead', 'apples', 'sword', 'fishing', 'net', 'lights', 'norns', 'duel']
    .map((name) => 'assets/scene-' + name + '.webp'),
  ...['golos-text', 'literata', 'cormorant-garamond'].flatMap((font) =>
    ['latin', 'cyrillic'].map((subset) => 'assets/' + font + '-' + subset + '.woff2'),
  ),
  'tree.js',
  'great.js',
  'great.css',
  'study.js',
  'books.js',
  'data.js',
  'books-data.js',
  'refs.js',
  'gaiman.js',
  'svetlanov.js',
  'gaiman-extra.js',
  'svetlanov-extra.js',
  'assets/192.png',
  'assets/512.png',
  'assets/forest.webp',
  'assets/atlas.webp',
  'assets/atlas2.webp',
  'assets/atlas3.webp',
  'assets/atlas4.webp',
  'assets/atlas5.webp',
  'assets/atlas6.webp',
  'assets/atlas7.webp',
  'assets/faces.webp',
  'assets/faces2.webp',
  'assets/faces3.webp',
  'assets/faces4.webp',
  'assets/tree.svg',
];
const originals = {};
for (const { optional } of require('../docs/plan/05-register.json').entries) {
  if (!optional) continue;
  const { file, bytes } = optional;
  if (!/^assets\/original-v\d+-[a-z]+\.webp$/.test(file) || shell.includes(file))
    throw Error('Invalid original: ' + file);
  const data = fs.readFileSync(file);
  if (data.length !== bytes) throw Error('Update the atlas register: ' + file);
  originals[file] = { bytes, sha256: crypto.createHash('sha256').update(data).digest('hex') };
}
const inventory = JSON.stringify(originals);
const hash = crypto.createHash('sha256');
for (const file of shell) hash.update(fs.readFileSync(file));
const src = fs.readFileSync('scripts/worker.txt', 'utf8');
hash.update(src).update(JSON.stringify(shell)).update(inventory);
fs.writeFileSync(
  'sw.js',
  "const VERSION='shell-" +
    hash.digest('hex').slice(0, 14) +
    "';\nconst SHELL=" +
    JSON.stringify(shell) +
    ';\n' +
    'const ORIGINALS=' + inventory + ';\n' +
    src,
);
console.log(shell.length, 'offline assets');
