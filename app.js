'use strict';
const $ = (s) => document.querySelector(s),
  root = $('#root'),
  key = 'yggtree.v1';
let savedState;
let profileError = false;
try {
  savedState = localStorage.getItem(key);
  window.S = profile.migrate(savedState ? JSON.parse(savedState) : null);
} catch {
  profileError = true;
  window.S = profile.migrate();
}
function setProtection(mode) {
  if (![0, 2].includes(mode)) throw RangeError('Неизвестный режим защиты');
  S.safe = mode;
  S.chooseReadingMode = false;
  return save();
}
function setScope(scope) {
  if (!['all', 's', 'g'].includes(scope)) throw RangeError('Неизвестный источник');
  S.scope = scope;
  return save();
}
function save() {
  try {
    if (profileError) throw Error();
    localStorage.setItem(key, JSON.stringify(S));
    return true;
  } catch {
    notify(profileError ? 'Профиль недоступен. Восстановите данные из копии.' :
      'Не удалось сохранить данные. Проверьте свободное место.', {persistent:true});
    return false;
  }
}
function esc(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  );
}
const paths = {
  home: 'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
  info: 'M12 2a10 10 0 1 0 .01 0M12 11v6M12 7v.5',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  more: 'M4 11h2v2H4zM11 11h2v2h-2zM18 11h2v2h-2z',
  link: 'M10 14l4-4M7 12l-2 2a4 4 0 0 0 6 6l3-3M10 7l3-3a4 4 0 0 1 6 6l-2 2',
  expand: 'M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6',
  compass: 'M12 2a10 10 0 1 0 .01 0M16 8l-3 5-5 3 3-5zM12 2v3m0 14v3M2 12h3m14 0h3',
  shield: 'M12 2 3 6v5q1 7 9 11 8-4 9-11V6zM12 6v11m-3-7 3-2 3 2',
  hourglass: 'M5 3h14M5 21h14M7 3v4l10 10v4M17 3v4L7 17v4',
  star: 'M12 2l3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z',
  moon: 'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  tune: 'M3 7h3m6 0h9M3 17h10m6 0h2M12 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0m7 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  search: 'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
  people: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M5 21v-2a7 6 0 1 1 14 0v2M2 18q-1-4 3-6M22 18q1-4-3-6',
  tree: 'M12 2v16m-7 4 7-5 7 5M3 11l9 5 9-5M4 5l8 6 8-6M8 3l4 4 4-4M7 7V4m10 3V4M12 18v4',
  books: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  facts: 'M6 17c0-6-9-12 15-15-1 11-2 17-15 15ZM2 22 17 7m-6 6h6',
  study: 'M4 3l16 16M20 3 4 19M4 3l5 1M4 3l1 5M20 3l-5 1m5-1-1 5M3 14l7 7m4 0 7-7',
  right: 'M4 12h16m-6-6 6 6-6 6',
  back: 'M20 12H4m6-6-6 6 6 6',
  diamond: 'M12 2l8 10-8 10-8-10zM12 7v10',
};
function icon(k) {
  return (
    '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="' +
    (paths[k] || paths.diamond) +
    '"/></svg>'
  );
}
document.querySelectorAll('[data-icon]').forEach((x) => (x.innerHTML = icon(x.dataset.icon)));
const db = Object.fromEntries(DATA.map((e) => [e.id, e])),
  chap = Object.fromEntries(CHAPTERS.map((c) => [c.id, c]));
function refs(e) {
  return (window.REFS?.[e.id] || []).map(([id, p]) => ({ id, p }));
}
function nameOf(e) {
  return (S.scope === 's' && e.s) || e.name;
}
const mnemonics = {
  odin: 'Один глаз. Два ворона. Восемь ног у коня.',
  thor: 'Молот в руке, пояс на талии, два козла в упряжке.',
  loki: 'Отец волка и мать коня.',
  heimdall: 'Страж моста поднимет рог, когда придут враги.',
  tyr: 'Рука в пасти волка — цена данного слова.',
  freya: 'Соколиные перья за плечами, золотое ожерелье на шее.',
  freyr: 'Золотая щетина вепря напоминает о спелой ниве.',
  frigg: 'Мать, которая сочла омелу слишком юной для клятвы.',
  idunn: 'Её яблоки возвращают богам молодость.',
  skadi: 'Снег в горах и муж, выбранный по ногам.',
  bragi: 'Чтобы вспомнить бога поэзии, представьте арфу на пиру.',
  baldr: 'Самый светлый из асов и крошечная веточка омелы.',
  sleipnir: 'Вдвое больше ног, чем у обычного коня.',
  sigurd: 'Обжёг палец, готовя сердце дракона, и понял язык птиц.',
};
const source = (c) => (c.book === 's' ? 'Светланов' : 'Гейман'),
  inBook = (c) => !!c && (S.scope === 'all' || S.scope === c.book);
function visible(c) {
  return inBook(c) && (!S.safe || S.read.includes(c.id));
}
function visibleRefs(e) {
  return refs(e).filter(r => visible(chap[r.id]));
}
function eligible(e) {
  return !!e && Object.hasOwn(db, e.id) &&
    ((!S.safe && S.scope === 'all') || refs(e).some(r => visible(chap[r.id])));
}
function entities() {
  return DATA.filter(eligible);
}
function roleOf(e) {
  return S.safe || (S.scope === 's' && /Гейман/.test(e.role)) ||
    (S.scope === 'g' && /Светланов/.test(e.role)) ? e.kind : e.role;
}
function descriptionOf(e) {
  return S.safe ? e.kind : sourceDescription(e);
}
function sourceDescription(e) {
  return articleDescription(e);
}
const portraits =
  'odin thor loki freya frigg fenrir tyr heimdall baldr hel njord freyr bragi idunn sif skadi mimir ymir surtr jormungandr sleipnir sigurd brynhild gudrun gunnar'.split(
    ' ',
  );
const portraits2 =
  'sigmund volund volsung signy sinfjotli siggeir gjuki atli hogni regin hodr vidar vali hermod sigyn angrboda skirnir thjalfi aegir hymir hrungnir utgardloki brokk eitri andvari'.split(
    ' ',
  );
const portraits3 =
  'bor bestla vili ve hoenir jord magni modi thrud ullr urd verdandi skuld sol ran laufey kvasir gerd thrym thjazi hjalprek hjordis grani krimhild guttorm'.split(
    ' ',
  );
const portraits4 =
  'buri ask embla mani bergelmir valiloki narvi fulla elli thokk gilling suttung gunnlod baugi ivaldi nidhogg ratatosk heidrun svadilfari jarnsaxa egil roskva fjolnir lingi nidud'.split(
    ' ',
  );
const scenes =
  'asgard midgard vanaheim alfheim jotunheim svartalfheim niflheim muspelheim helheim yggdrasil mjolnir gungnir draupnir skidbladnir gram bifrost huginn fafnir gullinbursti goats brisingamen apples gjallarhorn mimirwell norns'.split(
    ' ',
  );
const scenes2 =
  'valhalla urdwell hvergelmir utgard gautland aesir vanir jotnar elves dwarves megingjord mead andvaranaut falcon hair valkyries einherjar volsungs gjukings ivaldisons fjalar galar gylfi ginnungagap ragnarok'.split(
    ' ',
  );
const scenes3 =
  'vigrid laerad zealand elivagar gjoll var hugi nanna lofn fimafeng hlidskjalf mistletoe gleipnir shoe bowl geirrod hyrrokkin vadi audhumla modgud rannet naglfar hringhorni garm fimbulwinter'.split(
    ' ',
  );
const scenes4 =
  'breidablik idavoll noatun hnitbjorg stonehills barri lyngvi franang muspelsons forseti rind eir vor sjofn syn saga hlin gna gefjon thrudgelmir bolthorn farbauti grid gymir aurboda'.split(
    ' ',
  );
const scenes5 =
  'beli logi hrym grimir mokkurkalfi skoll hati geri freki saehrimnir gullfaxi lit alvis har jafnhar thridi mundilfari glen vala groa aurvandil eldir lif lifthrasir sigi'.split(
    ' ',
  );
const scenes6 =
  'skadiman bredi rerir ljod borghild roar svinta gilimi alf hreidmar otr agnar hjalmgunnar glaumvor kostbera vingi slagfid egilarcher mime bodvild amiliag hundings huns varni gnita'.split(
    ' ',
  );
const scenes7 =
  'hofud freysword leding dromi odrerir bodn son rati cauldron flamesword hunger thirst bed mimung hindarfjall rhine mon kalleva grensund wolfdale nordri sudri vestri austri gridstaff'.split(
    ' ',
  );
const artwork = new Map();
for (const [sheet, ids] of Object.entries({
  faces: portraits,
  faces2: portraits2,
  faces3: portraits3,
  faces4: portraits4,
  atlas: scenes,
  atlas2: scenes2,
  atlas3: scenes3,
  atlas4: scenes4,
  atlas5: scenes5,
  atlas6: scenes6,
  atlas7: scenes7,
})) {
  ids.forEach((id, i) => artwork.set(id, { sheet, i }));
}
function sigil(e) {
  const seed = [...e.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const marks = Array.from(
    { length: 12 },
    (_, i) =>
      '<path transform="rotate(' +
      i * 30 +
      ' 50 50)" d="' +
      ((seed >> i) & 1 ? 'M46 15 50 7 54 15' : 'M50 8v8') +
      '"/>',
  ).join('');
  return (
    '<span class="monogram"><svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><circle cx="50" cy="50" r="32"/>' +
    marks +
    '</svg><span>' +
    esc(nameOf(e)[0]) +
    '</span></span>'
  );
}
function art(e) {
  return imageKnown(e) ? portraitArt(e) : sigil(e);
}
function portraitImage(e) {
  return artwork.get({ tanngrisnir: 'goats', tanngnjostr: 'goats', muninn: 'huginn' }[e.id] || e.id);
}
function portraitArt(e) {
  const image = portraitImage(e);
  if (!image) return sigil(e);
  const { sheet, i } = image;
  return `<span aria-hidden="true" class="print" style="background-image:url(assets/${sheet}.webp);background-position:${(i % 5) * 25}% ${Math.floor(i / 5) * 25}%"></span>`;
}
function link(id, label) {
  return db[id] && eligible(db[id])
    ? '<a class="chip" href="#person/' +
        id +
        '">' +
        esc(
          label ||
            nameOf(db[id]) +
              (S.safe === 2 ? '' : {
                vali: ' · сын Одина',
                valiloki: ' · сын Локи',
                skadiman: ' · хозяин Бреди',
                skadi: ' · великанша',
              }[id] || ''),
        ) +
        '</a>'
    : '';
}
const empty = (msg = 'Здесь пока пусто') =>
  '<p class="panel muted">' +
  msg +
  (S.safe ? ' Проверьте отметки прочитанных глав в разделе «Книги».' : '') +
  '</p>';
function entryRole(e) {
  let role = roleOf(e);
  // Both names point to the same paragraph in g47, which explicitly gives both families.
  if (S.safe && visible(chap.g47) && ['vali', 'valiloki'].includes(e.id)) {
    role = e.id === 'vali' ? 'сын Одина и Ринд' : 'сын Локи и Сигюн';
  } else if (S.safe && ['vali', 'valiloki', 'skadi', 'skadiman'].includes(e.id)) {
    const ref = visibleRefs(e)[0];
    if (ref) role += ' · ' + source(chap[ref.id]) + ' · ' + chap[ref.id].title + ' § ' + ref.p;
  }
  return role;
}
function line(e) {
  const role = entryRole(e);
  return (
    '<a class="entry row" href="#person/' +
    e.id +
    '">' +
    art(e) +
    '<span><b>' +
    esc(nameOf(e)) +
    '</b><small>' +
    esc(role) +
    '</small></span>' +
    icon('right') +
    '</a>'
  );
}
const norm = (v) =>
  String(v)
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]/g, '');
function near(a, b) {
  if (a.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    a.slice(i) === b.slice(i + 1) ||
    a.slice(i + 1) === b.slice(i) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}
function searchBox() {
  return (
    '<div class="searchRow"><label class="find row">' +
    icon('search') +
    '<input id="query" type="search" maxlength="160" placeholder="Поиск по каталогу" aria-label="Поиск по каталогу" autocomplete="off"></label></div>'
  );
}
function heading(title, href, label = 'Все') {
  return (
    '<div class="sectionHead row"><h2>' +
    title +
    '</h2>' +
    (href ? '<a class="row" href="#' + href + '">' + label + icon('right') + '</a>' : '') +
    '</div>'
  );
}
window.PAIRS = [
  ['freyr', 'freya', 'Брат и сестра из ванов. Фрейру принадлежит золотой вепрь, Фрейе — ожерелье.'],
  ['frigg', 'freya', 'Фригг — мать Бальдра. Фрейя — сестра Фрейра.'],
  ['hel', 'helheim', 'Хель — дочь Локи. Тем же именем называют её царство.'],
  ['vali', 'valiloki', 'Один Вали — сын Одина, другой — сын Локи.'],
  ['loki', 'utgardloki', 'Локи участвует в испытаниях. Утгарда-Локи их устраивает.'],
  ['midgard', 'asgard', 'В Мидгарде живут люди, в Асгарде — асы.'],
  ['huginn', 'muninn', 'Хугин напоминает о мысли, Мунин — о памяти.'],
  ['skoll', 'hati', 'Сколль гонится за солнцем, Хати — за луной.'],
  ['sleipnir', 'svadilfari', 'Слейпнир носит Одина. Его отец Свадильфари таскал камни.'],
  ['idunn', 'sif', 'Яблоки молодости у Идунн, золотые волосы у Сив.'],
  ['bifrost', 'yggdrasil', 'Биврёст — мост, Иггдрасиль — дерево, которое соединяет миры.'],
  ['norns', 'valkyries', 'Норны определяют судьбы, валькирии выбирают павших.'],
  ['ymir', 'mimir', 'Из тела Имира создали мир. У источника Мимира ищут мудрость.'],
  ['thor', 'tyr', 'Тор известен своим молотом, Тюр — отвагой при связывании волка.'],
  ['njord', 'freyr', 'Ньёрд связан с морем. Его сын Фрейр приносит урожай.'],
  ['fenrir', 'garm', 'Фенрир сражается с Одином, а пёс Гарм — с Тюром.'],
  ['sol', 'mani', 'Соль ведёт солнце, Мани — луну.'],
  ['jormungandr', 'nidhogg', 'Мировой змей опоясывает Мидгард. Нидхёгг грызёт корень ясеня.'],
  ['surtr', 'ymir', 'Сурт приходит с огнём в конце времён. Имир появляется в самом начале.'],
  ['niflheim', 'muspelheim', 'Холод и туман Нифльхейма встречаются с жаром Муспелльхейма.'],
  ['gullinbursti', 'gullfaxi', 'Первый — вепрь Фрейра с золотой щетиной. Второй — конь великана Грунгнира.'],
  ['sigurd', 'sigmund', 'Сигмунд — отец, Сигурд — его сын, победитель дракона.'],
  ['brynhild', 'gudrun', 'Сигурд разбудил Брунхильд, а женился на Гудрун.'],
  ['gungnir', 'mjolnir', 'Гунгнир — копьё Одина, Мьёлльнир — молот Тора.'],
].filter(([a, b]) => db[a] && db[b]);
function pairInScope(a, b) {
  if (S.scope === 's' && ['huginn', 'hel', 'vali'].includes(a)) return false;
  if (S.scope === 'g' && ['skoll', 'sol', 'gullinbursti'].includes(a)) return false;
  return true;
}
function toggle(list, id, at) {
  const name = profile.favorites.find(k => S[k] === list);
  const index = list.indexOf(id);
  const oldTime = S.savedAt[name + ':' + id];
  const added = profile.toggleFavorite(S, name, id, at);
  if (save() && !added) offerUndo(name, id, index, oldTime);
  return added;
}
function star(list, id, label = 'Избранное') {
  return (
    '<button class="star ' +
    (S[list].includes(id) ? 'on' : '') +
    '" data-list="' +
    list +
    '" data-id="' +
    id +
    '" aria-label="' + esc(label) + '" aria-pressed="' +
    S[list].includes(id) +
    '">' +
    icon('star') +
    '</button>'
  );
}
document.addEventListener('click', ev => {
  const b = ev.target.closest('button[data-list]');
  if (!b || !profile.favorites.includes(b.dataset.list)) return;
  toggle(S[b.dataset.list], b.dataset.id);
  syncStars(b.dataset.list, b.dataset.id, b);
  if (location.hash.startsWith('#saved') && !history.state.layer) render();
});
function allFacts() {
  return CHAPTERS.filter(visible).flatMap((c) => c.facts.map((f, i) => ({ ...f, c, key: c.id + '-' + i })));
}
function settings() {
  root.innerHTML = `<div class="bk">
    <h1>Настройки</h1>
    <section class="panel" id="appearance"></section>
    <section class="panel" id="reading"><h2>Чтение</h2>
      <label id="sourceSetting" class="row">Источник</label>
      ${protectionControl()}<div id="readingHint">${readingHint()}</div>
      <a href="#books">Мои книги</a>
    </section>
    <section class="panel"><h2>Данные</h2>
      <p>Прогресс, история, избранное и настройки хранятся в этом браузере. Перед очисткой данных или сменой устройства сохраните копию.</p>
      <div class="chips">
        <button class="btn primary" id="dump">Сохранить резервную копию</button>
        <label class="btn bk-import">Восстановить данные<input type="file" accept=".json,application/json" id="restore"></label>
      </div>
      <p id="restoreError" role="alert"></p>
      <details><summary>Что входит в копию</summary>
        <p>Файл JSON содержит настройки, прогресс чтения и занятий, историю, закладки и избранное.
        Текст книг и оригиналы иллюстраций в копию не входят. При восстановлении уже подключённые книги останутся на устройстве.</p>
      </details>
    </section>
  </div>`;
  visuals.settings();
  bindProtection($('#reading'), () => { $('#readingHint').innerHTML = readingHint(); });
  bindBackup();
}
function bindBackup() {
  $('#dump').onclick = () => {
    let a = document.createElement('a');
    a.download = 'yggtree.json';
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ yggtree: 1, data: S })], { type: 'application/json' }),
    );
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $('#restore').onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const error = $('#restoreError');
    error.textContent = '';
    let data;
    try {
      data = profile.restore(JSON.parse(await file.text()));
    } catch {
      error.textContent = 'Не удалось прочитать копию YGGTREE. Выберите исправный файл.';
      return;
    }
    if (!error.isConnected || !confirm('Заменить текущий прогресс и настройки данными из копии?')) return;
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch {
      error.textContent = 'Не удалось сохранить копию. Проверьте свободное место и повторите попытку.';
      return;
    }
    location.reload();
  };
}
function go(...args) {
  return atlasNav.visit('#' + args.filter(x => x != null).join('/'));
}
function render() {
  return atlasNav.render();
}
function paint() {
  let dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  if ($('#appearance select[name=theme]')) $('#appearance select[name=theme]').value = S.theme;
  document.querySelector('meta[name=theme-color]').content = dark ? '#101918' : '#f8f6ee';
}
$('#scope').onchange = (e) => {
  setScope(e.target.value);
  render().then(() => e.target.focus({ preventScroll: true }));
};
function more() {
  const groups = [
    ['Моя коллекция', [
      ['saved', 'star', 'Избранное'],
      ['saved/history', 'hourglass', 'История'],
      ['books', 'books', 'Мои книги'],
    ]],
    ['Изучение', [
      ['facts', 'facts', 'Факты и источники'],
      ['study', 'study', 'Проверить себя'],
    ]],
    ['Приложение', [
      ['settings', 'tune', 'Настройки'],
      ['offline', 'download', 'Офлайн-доступ'],
      ['about', 'info', 'Об атласе'],
    ]],
  ];
  root.innerHTML = '<h1>Ещё</h1><div class="more-groups">' +
    groups.map(([title, links]) => '<section><h2>' + title + '</h2>' +
      links.map(([route, symbol, label]) =>
        `<a href="#${route}">${icon(symbol)}<span>${label}</span>${icon('right')}</a>`
      ).join('') + '</section>').join('') + '</div>';
}

function offline() {
  root.innerHTML = '<div class="bk"><h1>Офлайн-доступ</h1>' +
    '<section class="panel" id="offline"></section>' +
    '<section class="panel"><h2>Установка</h2><p id="installAtlas"></p></section></div>';
  showCollection($('#offline'));
  visuals.installation();
}

function about() {
  root.innerHTML = `<article class="bk">
    <h1>Об атласе</h1>
    <p class="lead">YGGTREE · версия 2.0</p>
    <p>Путеводитель по скандинавским мифам помогает вспомнить имя во время чтения или проследить судьбу героя от одной истории к другой.</p>
    <h2>С чего начать</h2>
    <p>В <a href="#home">Атласе</a> ищите по имени или примете. В карточке нажмите на имя родственника для краткой справки. Звезда сохраняет находку в <a href="#saved">избранном</a>.</p>
    <p>В <a href="#books">Моих книгах</a> отметьте прочитанные главы и включите защиту от спойлеров. Файл книги понадобится только для чтения и поиска по полному тексту. Великое древо показывает все связи выбранных книг.</p>
    <h2>Литературные источники</h2>
    <ul><li>Нил Гейман, «Скандинавские боги»</li>
    <li>Юрий Светланов, «Скандинавские сказания о богах и героях»</li>
    <li><a href="#facts/edda">«Старшая Эдда»</a> в дополнительных материалах</li></ul>
    <p>Авторы по-разному передают имена, родство и ход событий. Атлас сопоставляет эти версии. Порядок рассказов в ленте — один из возможных. Сверить детали можно в <a href="#facts">фактах и источниках</a>.</p>
    <h2>Иллюстрации</h2>
    <p>Картины и портреты созданы с помощью генеративных моделей. Внешность героев, одежда и обстановка отражают художественную интерпретацию.</p>
    <a href="https://github.com/artwem/yggtree" target="_blank" rel="noopener">Исходный код на GitHub ↗</a>
  </article>`;
}

atlasNav.screen('offline', offline, {section:'more',title:'Офлайн-доступ'});
atlasNav.screen('about', about, {section:'more',title:'Об атласе'});

// A short finger drift can suppress the browser's click even without scrolling.
function enableTabTaps(bar) {
  let link, start, top, time;
  bar.addEventListener('touchstart', e => {
    link = e.touches.length === 1 && e.target.closest('a');
    start = e.touches[0];
    top = scrollY;
    time = e.timeStamp;
  }, { passive: true });
  function check(e) {
    const point = e.changedTouches[0];
    if (e.touches.length > 1 || point.identifier !== start.identifier || scrollY !== top ||
        Math.hypot(point.clientX - start.clientX, point.clientY - start.clientY) > 18) link = null;
  }
  bar.addEventListener('touchmove', check, { passive: true });
  bar.addEventListener('touchcancel', () => { link = null; });
  bar.addEventListener('touchend', e => {
    check(e);
    if (!link || e.touches.length || e.timeStamp - time > 400 || e.defaultPrevented) return;
    const point = e.changedTouches[0];
    if (!link.contains(document.elementFromPoint(point.clientX, point.clientY))) return;
    if (e.cancelable) e.preventDefault();
    link.click();
  });
}
// Screen dispatch never pushes a browser entry. Registered modules take precedence.
function drawPage(id, extra, page) {
  if (page === 'saved') return savedPage(id);
  if (page === 'books') {
    return renderBooks(root, id, Number(extra) || undefined);
  }
  if (page === 'tree') return renderTree(root, id || 'great', extra);
  if (page === 'study') return renderStudy(root, id, extra);
  const draw = { settings, more, gallery:atlasGallery, events:drawStories, person, people:directory, facts, __proto__:null }[page];
  return (draw || home)(id, extra);
}
document.addEventListener('keydown', (e) => {
  if ($('dialog[open]')) return;
  if (e.key === '/' && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) {
    e.preventDefault();
    openSearch();
  }
  if (e.key === 'Escape' && $('#query')?.value) {
    $('#query').value = '';
    $('#query').dispatchEvent(new Event('input'));
  }
});

$('#discover').onclick = () => openSearch();
if (profileError || S.protectionNotice) {
  const notice = document.createElement('p');
  notice.className = 'wrap panel';
  notice.id = 'protectionNotice';
  notice.setAttribute('role', 'status');
  notice.textContent = profileError
    ? 'Не удалось открыть профиль. Данные не перезаписаны. Восстановите копию в настройках.'
    : 'Вместо частичной защиты включена полная. Теперь скрыты также описания, связи и события непрочитанных глав. Изменить защиту можно в настройках.';
  const dismiss = document.createElement('button');
  dismiss.className = 'chip';
  dismiss.textContent = 'Понятно';
  dismiss.onclick = () => notice.remove();
  notice.append(' ', dismiss);
  root.before(notice);
  delete S.protectionNotice;
}
if (savedState && !profileError && JSON.stringify(S) !== savedState) save();
atlasNav.layer('storyFilters',drawStoryFilters);
root.addEventListener('click',followStory);
visuals.init();
atlasNav.start();
if ('serviceWorker' in navigator && window.isSecureContext)
  navigator.serviceWorker
    .register('./sw.js')
    .then((reg) => {
      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        next?.addEventListener('statechange', () => {
          if (next.state === 'installed' && navigator.serviceWorker.controller) {
            const bar = $('#toast');
            clearTimeout(notify.t);
            bar.innerHTML = 'Есть обновление <button class="btn">Открыть</button>';
            bar.querySelector('button').onclick = () => location.reload();
          }
        });
      });
    })
    .catch(() => notify('Офлайн-режим недоступен. Проверьте подключение.', {persistent:true}));
