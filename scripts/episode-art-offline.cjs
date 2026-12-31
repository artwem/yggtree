// Build from the page, the original register and complete WebP pairs only.
const fs = require('node:fs');
const { createHash } = require('node:crypto');
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');

function build() {
  const page = read('index.html');
  const imports = Array.from(page.matchAll(/(?:src|href)="([\w-]+\.(?:css|js))"/g), m => m[1]);
  const required = [
    '192.png', '512.png', 'tree.svg', 'forest.webp', 'sagas.webp', 'baldr.webp',
    ...['ash','wall','mead','apples','sword','fishing','net','lights','norns','duel']
      .map(id => 'scene-' + id + '.webp'),
    ...['atlas','atlas2','atlas3','atlas4','atlas5','atlas6','atlas7','faces','faces2','faces3','faces4']
      .map(id => id + '.webp'),
    ...['golos-text','literata','cormorant-garamond'].flatMap(font =>
      ['latin','cyrillic'].map(subset => font + '-' + subset + '.woff2')),
  ];
  const shell = ['index.html', 'manifest.webmanifest', ...new Set(imports),
    ...required.sort().map(file => 'assets/' + file)];
  const assets = fs.readdirSync('assets').sort();
  const registered = require('../docs/plan/05-register.json').entries.flatMap(e => e.optional || []);
  const pairs = new Set(registered.map(({file}) => file.slice('assets/original-v1-'.length, -5)));
  for (const name of assets) {
    if (/^(plate|original)-v1-/.test(name)) {
      const match = name.match(/^(?:plate|original)-v1-([a-z][a-z0-9]*(?:-[a-z0-9]+)*)\.webp$/);
      if (!match) throw Error('Invalid asset name: ' + name);
      pairs.add(match[1]);
    }
  }
  const originals = {};
  for (const id of pairs) {
    shell.push('assets/plate-v1-' + id + '.webp');
    const file = 'assets/original-v1-' + id + '.webp';
    const data = fs.readFileSync(file);
    originals[file] = { bytes: data.length, sha256: createHash('sha256').update(data).digest('hex') };
  }
  for (const { file, bytes } of registered) {
    if (originals[file]?.bytes !== bytes)
      throw Error('Missing or changed registered original: ' + file);
  }
  const hash = createHash('sha256');
  // Match the LF text served by Pages, even on a Windows checkout.
  for (const file of shell)
    hash.update(/\.(js|css|html|webmanifest|svg)$/.test(file) ? read(file) : fs.readFileSync(file));
  const src = read('scripts/worker.txt');
  const files = JSON.stringify(shell), inventory = JSON.stringify(originals);
  const version = hash.update(src).update(files).update(inventory).digest('hex').slice(0, 14);
  return `const VERSION='shell-${version}';\nconst SHELL=${files};\nconst ORIGINALS=${inventory};\n` + src;
}

function main() {
  const worker = build();
  if (process.argv.includes('--check')) {
    if (worker !== read('sw.js')) throw Error('Rebuild with node scripts/episode-art-offline.cjs');
  } else fs.writeFileSync('sw.js', worker);
}
if (require.main === module) main();
module.exports = build;
module.exports.main = main;
