'use strict';
const $ = (s) => document.querySelector(s),
  root = $('#root'),
  key = 'yggtree.v1';
const defaults = {
  read: [],
  scope: 'all',
  safe: 0,
  study: {},
  recent: [],
  stars: [],
  theme: 'auto',
  factStars: [],
  bookmarks: [],
  sceneStars: [],
  eventStars: [],
};
const savedState = localStorage.getItem(key);
window.S = { ...defaults, chooseReadingMode: !savedState, ...JSON.parse(savedState || '{}') };
S.trail ??= S.recent.map(id => 'person/' + id);
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    notify('Не удалось сохранить данные. Проверьте свободное место.');
  }
}
function esc(s) {
  return String(s ?? '').replace(
    /[&<>"']/g,
    (x) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[x],
  );
}
function notify(text) {
  $('#toast').textContent = text;
  clearTimeout(notify.t);
  notify.t = setTimeout(() => ($('#toast').textContent = ''), 3000);
}
const paths = {
  home: 'M2 11l10-9 10 9M5 9v12h5v-7h4v7h5V9',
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
  inBook = (c) => S.scope === 'all' || S.scope === c.book;
function eligible(e) {
  return (
    (S.scope === 'all' && S.safe !== 2) ||
    refs(e).some((r) => chap[r.id] && inBook(chap[r.id]) && (S.safe !== 2 || S.read.includes(r.id)))
  );
}
function entities() {
  return DATA.filter(eligible);
}
function visible(c) {
  return inBook(c) && (!S.safe || S.read.includes(c.id));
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
  const image = artwork.get({ tanngrisnir: 'goats', tanngnjostr: 'goats', muninn: 'huginn' }[e.id] || e.id);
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
function line(e) {
  return (
    '<a class="entry row" href="#person/' +
    e.id +
    '">' +
    art(e) +
    '<span><b>' +
    esc(nameOf(e)) +
    '</b><small>' +
    esc(S.safe === 2 ? e.kind : e.role) +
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
function ranked(query, kind) {
  const q = norm(query);
  return entities()
    .filter((e) => !kind || e.kind === kind)
    .map((e) => {
      let names = [nameOf(e), e.name, e.s, ...(e.alt || []), ...(window.FORMS?.[e.id] || [])]
        .filter(Boolean)
        .map(norm);
      return [
        e,
        !q
          ? 0
          : names.includes(q)
            ? 0
            : names.some((n) => n.startsWith(q))
              ? 1
              : names.some((n) => n.includes(q))
                ? 2
                : names.some((n) => near(n, q))
                  ? 3
                  : 4,
      ];
    })
    .filter((x) => x[1] < 4)
    .sort(([a, x], [b, y]) => x - y || nameOf(a).localeCompare(nameOf(b), 'ru'));
}
function matches(query, kind) {
  return ranked(query, kind).map(([e]) => e);
}
function searchBox() {
  return (
    '<div class="searchRow"><label class="find row">' +
    icon('search') +
    '<input id="query" type="search" placeholder="Поиск по атласу" aria-label="Поиск по справочнику" autocomplete="off"></label></div>'
  );
}
function lookup(home) {
  const q = $('#query'),
    out = $('#results');
  q.value = history.state?.query || '';
  function update() {
    let k = history.state?.kind || '';
    let show = !home || !!q.value.trim();
    if (home) $('#landing').hidden = show;
    out.request = null;
    if (home && show) {
      out.pending = searchAtlas(out, q.value, history.state?.limits);
      return;
    }
    const list = show ? matches(q.value, k) : [];
    const term = norm(q.value);
    if (term && !home) {
      for (const [id, label] of allowedClues()) {
        const e = db[id];
        if ((!k || e.kind === k) && !list.includes(e) && (norm(label).includes(term) || near(norm(label), term)))
          list.push(e);
      }
    }
    out.innerHTML = show
      ? '<p class="muted">Найдено · ' +
        list.length +
        '</p><div class="entries">' +
        (list.map(line).join('') || empty('Совпадений нет. Попробуйте другое написание.')) +
        '</div>'
      : '';
    document
      .querySelectorAll('[data-kind]')
      .forEach((x) => x.classList.toggle('active', x.dataset.kind === k));
  }
  q.oninput = () => {
    history.replaceState({ ...history.state, query: q.value, limits: null }, '');
    update();
  };
  document.querySelectorAll('[data-kind]').forEach(
    (x) =>
      (x.onclick = () => {
        history.replaceState({ ...history.state, kind: x.dataset.kind }, '');
        update();
      }),
  );
  update();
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
function home() {
  if (S.chooseReadingMode && !S.safe) {
    root.innerHTML =
      '<section class="hero welcome"><h1>Читаете книгу?</h1>' +
      '<p>Отметьте прочитанные главы, чтобы скрыть будущие события. Загружать книгу необязательно.</p>' +
      '<button class="btn" id="startReading">Читать без спойлеров</button></section>' +
      '<button class="panel" id="openAtlas">Открыть атлас без ограничений →</button>';
    function chooseMode(safe) {
      S.safe = safe;
      S.chooseReadingMode = false;
      save();
      if (safe) go('books');
      else render();
    }
    $('#startReading').onclick = () => chooseMode(2);
    $('#openAtlas').onclick = () => chooseMode(0);
    return;
  }
  if (S.safe && !CHAPTERS.some(visible)) {
    root.innerHTML =
      '<section class="hero welcome"><h1>Что вы уже прочитали?</h1>' +
      '<p>Отметьте главы выбранной книги, чтобы открыть факты и тренировки.</p>' +
      '<a class="btn" href="#books">Выбрать главы</a></section>' +
      '<a class="panel" href="#settings">Настроить защиту от спойлеров →</a>';
    return;
  }
  const recent = S.recent.filter(i => db[i] && eligible(db[i]));
  const ids = recent.length ? recent.slice(0, 6) :
    [...new Set([...portraits, ...entities().map(e => e.id)])].filter(i => eligible(db[i])).slice(0, 6);
  const facts = allFacts(),
    item = facts[Math.floor(Date.now() / 86400000) % facts.length];
  root.innerHTML =
    searchBox() +
    '<section id="results"></section><div id="landing">' +
    visuals.feature() +
    heading(recent.length ? 'Недавние' : 'Знакомство с героями', 'people', 'Справочник') +
    '<div class="portraits">' +
    (ids
      .map((id) => '<a href="#person/' + id + '">' + art(db[id]) + '<b>' + esc(nameOf(db[id])) + '</b></a>')
      .join('') || empty('Отметьте главы, чтобы открыть персонажей.')) +
    '</div>' +
    '<div class="shortcuts"><a href="#tree">' + icon('tree') + 'Древо</a>' +
    '<a href="#tree/worlds">' + icon('compass') + 'Миры</a>' +
    '<a href="#events">' + icon('hourglass') + 'События</a></div>' +
    (item
      ? '<a class="panel dailyFact" href="#facts/' +
        item.key +
        '"><div class="over">' +
        icon('facts') +
        ' Факт дня</div><p>' +
        esc(item.text) +
        '</p><small>' +
        source(item.c) +
        ' · ' +
        esc(item.c.title) +
        '</small></a>'
      : '') +
    '<a class="row panel" href="#study">' + icon('study') + ' Тренировки ' + icon('right') + '</a>' +
    (!S.read.length
      ? '<a class="panel row" href="#books">' +
        icon('books') +
        ' Отметить прочитанные главы или добавить EPUB ' +
        icon('right') +
        '</a>'
      : '') +
    '</div>';
  lookup(true);
}
function directory() {
  root.innerHTML =
    '<h1>Справочник</h1>' +
    searchBox() +
    '<div class="chips">' +
    ['', ...new Set(DATA.map((e) => e.kind))]
      .map((k) => '<button class="chip" data-kind="' + k + '">' + (k || 'Все') + '</button>')
      .join('') +
    '</div><div class="chips"><a class="chip" href="#facts/pairs">Не перепутай</a>' +
    '<a class="chip" href="#facts/edda">Старшая Эдда</a></div>' + visuals.views() + '<section id="results"></section>';
  lookup(false);
  visuals.directory();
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
function toggle(list, id) {
  let i = list.indexOf(id);
  if (i < 0) list.push(id);
  else list.splice(i, 1);
  save();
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
root.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-list]');
  if (!b) return;
  toggle(S[b.dataset.list], b.dataset.id);
  for (const item of root.querySelectorAll('[data-list]')) {
    if (item.dataset.list !== b.dataset.list || item.dataset.id !== b.dataset.id) continue;
    const on = S[item.dataset.list].includes(item.dataset.id);
    item.classList.toggle('on', on);
    item.classList.toggle('added', on && item === b);
    item.setAttribute('aria-pressed', String(on));
  }
  if (location.hash.startsWith('#saved')) render();
});
function allFacts() {
  return CHAPTERS.filter(visible).flatMap((c) => c.facts.map((f, i) => ({ ...f, c, key: c.id + '-' + i })));
}
function fact(f) {
  return (
    '<article class="panel"><div class="row spread"><a href="#books/' +
    f.c.id +
    '">' +
    source(f.c) +
    ' · ' +
    esc(f.c.title) +
    '</a>' +
    star('factStars', f.key) +
    '</div><p>' +
    esc(f.text) +
    '</p>' + chapterEvent(f.c, Number(f.key.split('-')[1])) + '<div class="row spread"><a href="#books/' +
    f.c.id +
    '/' +
    f.p +
    '">К тексту · § ' +
    f.p +
    '</a><a href="#study/' +
    f.c.id +
    '">Тренировка →</a></div></article>'
  );
}
function chronology() {
  const groups = [
    ['Боги · по порядку глав Геймана', 'g', 0, 50],
    ['Боги · по Светланову', 's', 0, 23],
    ['Вольсунги и Сигурд', 's', 24, 43],
    ['Велунд', 's', 45, 47],
  ];
  root.innerHTML +=
    '<h2>Хронология</h2>' +
    '<p class="muted">Сюжетные линии в порядке рассказа. Порядок глав не всегда совпадает со временем событий.</p>' +
    groups
      .map(([label, book, a, b]) => {
        let list = CHAPTERS.filter(
          (c) =>
            c.book === book &&
            +c.id.slice(1) >= a &&
            +c.id.slice(1) <= b &&
            !['g1', 'g2', 'g47'].includes(c.id) &&
            visible(c),
        );
        return list.length
          ? '<h2>' +
              label +
              '</h2><ol class="timeline">' +
              list
                .map(
                  (c) =>
                    '<li>' + visuals.scene(c) + chapterEvent(c) + '<a href="#books/' +
                    c.id +
                    '"><b>' +
                    esc(c.title) +
                    '</b></a><p>' +
                    esc(c.summary) +
                    '</p></li>',
                )
                .join('') +
              '</ol>'
          : '';
      })
      .join('');
  if (!$('.timeline')) root.insertAdjacentHTML('beforeend', empty('Нет доступных событий.'));
}

function facts(id) {
  let items = allFacts(),
    one = items.find((f) => f.key === id);
  let tabs = [
    ['', 'Истории'],
    ['pairs', 'Не перепутай'],
    ['atlas', 'Ассоциации'],
    ['edda', 'Старшая Эдда'],
  ];
  root.innerHTML =
    '<h1>Факты</h1><div class="chips">' +
    tabs
      .map(
        ([k, t]) =>
          '<a class="chip ' + ((id || '') === k ? 'active' : '') + '" href="#facts/' + k + '">' + t + '</a>',
      )
      .join('') +
    '</div><div id="collection"></div>';
  const out = $('#collection');
  if (one) {
    out.innerHTML = fact(one) + '<a href="#facts">Все истории →</a>';
    return;
  }
  if (S.safe === 2 && ['pairs', 'atlas'].includes(id)) {
    out.innerHTML = empty('В строгом режиме доступны только истории из прочитанных глав.');
    return;
  }
  if (id === 'pairs') {
    let pairs = PAIRS.filter(
      ([a, b]) =>
        pairInScope(a, b) &&
        [a, b].every((i) => eligible(db[i]) && (!S.safe || refs(db[i]).some((r) => visible(chap[r.id])))),
    );
    out.innerHTML = pairs.length
      ? '<a class="btn primary" href="#study/pairs">Закрепить отличия</a><div class="duo">' +
        pairs
          .map(([a, b, t]) => '<div class="panel"><div class="pair">' +
            [a, b].map(i => '<div>' + art(db[i]) + link(i) +
              (S.safe ? '' : '<small>' + esc(db[i].role) + '</small>') + '</div>').join('') +
            '</div><p>' + esc(t) + '</p></div>')
          .join('') +
        '</div>'
      : empty();
    return;
  }
  if (id === 'edda') {
    out.innerHTML =
      S.safe || S.scope !== 'all'
        ? empty('Дополнительные источники доступны в режиме «Все книги» без ограничений.')
        : '<p>«Речи Гримнира» · перевод и комментарии Генри Беллоуза</p><div class="duo">' +
          [
            [18, 'Вепря Сэхримнира варят для воинов каждый день. К вечеру он снова цел.'],
            [19, 'Один угощает Гери и Фреки своей едой. Ему самому хватает вина.'],
            [
              20,
              'Один беспокоится за обоих воронов, но больше всего боится, что не вернётся Мунин — память.',
            ],
            [25, 'На крыше чертога стоит коза Хейдрун. Она кормится ветвями, а воины получают от неё мёд.'],
            [26, 'Рядом с козой кормится олень. Капли с его рогов попадают в источник Хвергельмир.'],
            [32, 'Рататоск бегает по стволу ясеня и переносит слова между орлом и драконом.'],
          ]
            .map(
              ([n, t]) =>
                '<article class="panel"><p>' +
                t +
                '</p><a href="https://sacred-texts.com/book/the-poetic-edda/grimnismol" target="_blank" rel="noopener">Строфа ' +
                n +
                ' ↗</a></article>',
            )
            .join('') +
          '</div>';
    return;
  }
  if (id === 'atlas') {
    out.innerHTML =
      '<div class="entries">' +
      (entities()
        .filter((e) => !S.safe || refs(e).some((r) => S.read.includes(r.id)))
        .sort((a, b) => Number(!!mnemonics[b.id]) - Number(!!mnemonics[a.id]))
        .map((e) => line({ ...e, role: mnemonics[e.id] || e.role }))
        .join('') || empty()) +
      '</div>';
    return;
  }
  out.innerHTML =
    '<div class="row filters"><select id="topic" aria-label="Глава"><option value="">Все главы</option>' +
    CHAPTERS.filter(visible)
      .map((c) => '<option value="' + c.id + '">' + source(c) + ' · ' + esc(c.title) + '</option>')
      .join('') +
    '</select><button class="btn" id="shuffle">Наугад</button></div><div class="chips" id="selections"></div><small id="found"></small><div class="duo" id="cards"></div><button hidden id="loadFacts">Ещё истории ↓</button>';
  const collections = {
    'Все истории': '',
    Один: 'g11 g18 s2 s7 s10',
    'Локи и его дети': 'g16 g40 s8 s21',
    'Приключения Тора': 'g17 g19 g32 s13 s14 s15 s16 s17 s18 s20',
    Сокровища: 'g12 g23 s9 s12 s35 s37',
    Герои: 's24 s26 s27 s28 s29 s30 s31 s32 s34 s35 s36 s37 s38 s39 s40 s41 s42 s43 s45 s46 s47',
    Рагнарёк: 'g44 s22',
  };
  const saved = history.state?.facts;
  if (saved?.cid && items.some(f => f.c.id === saved.cid)) $('#topic').value = saved.cid;
  let collection = saved?.collection || '',
    limit = saved?.limit || 24;
  for (const [title, ids] of Object.entries(collections)) {
    if (ids && !items.some((f) => ids.split(' ').includes(f.c.id))) continue;
    let button = document.createElement('button');
    button.className = 'chip';
    button.textContent = title;
    button.onclick = () => {
      collection = ids;
      $('#topic').value = '';
      show();
    };
    button.dataset.chapters = ids;
    $('#selections').append(button);
  }
  if (![...$('#selections').children].some(b => b.dataset.chapters === collection)) collection = '';
  function show(random, more, key) {
    if (!more) limit = 24;
    const cid = $('#topic').value;
    if (cid) collection = '';
    for (let b of $('#selections').children)
      b.classList.toggle('active', b.dataset.chapters === collection && !cid);
    let a = items.filter((f) =>
      cid ? f.c.id === cid : !collection || collection.split(' ').includes(f.c.id),
    );
    $('#found').textContent = 'Историй · ' + a.length;
    const single = random ? a[Math.floor(Math.random() * a.length)] : a.find(f => f.key === key);
    $('#cards').innerHTML = single ? fact(single) : a.slice(0, limit).map(fact).join('') || empty();
    $('#loadFacts').hidden = !a.length || (a.length <= limit && !single);
    history.replaceState({ ...history.state, facts: { cid, collection, limit, key: single?.key } }, '');
  }
  $('#loadFacts').onclick = () => {
    limit += 24;
    show(false, true);
  };
  $('#topic').onchange = () => show();
  $('#shuffle').onclick = () => show(true);
  show(false, true, saved?.key);
}
function person(id, tab) {
  if (!Object.hasOwn(db, id)) {
    root.innerHTML = empty('Карточка не найдена.');
    return;
  }

  let e = db[id];
  if (!e || !eligible(e)) {
    root.innerHTML = empty('Карточка недоступна с текущими фильтрами.');
    return;
  }
  S.recent = [id, ...S.recent.filter((x) => x !== id)].slice(0, 12);
  recordVisit('person/' + id);
  let rs = refs(e).filter((r) => chap[r.id] && inBook(chap[r.id]) && (S.safe !== 2 || S.read.includes(r.id)));
  let names = [
    ...new Set(
      [e.name, e.s, ...(e.alt || []).filter((n) => !(window.FORMS?.[id] || []).includes(n))].filter(
        (x) => x && x !== nameOf(e),
      ),
    ),
  ];
  if (S.safe === 2) names = [];
  const family = kinship();
  const canDraw = relations(id, false, family).some(([k]) => k === 'Родитель' || k === 'Ребёнок');
  if (tab === 'stories' || tab === 'refs') tab = 'books';
  if (!['links', 'books'].includes(tab) && !(tab === 'family' && canDraw)) tab = '';
  const tabs = [
    ['', 'Кратко'],
    ['links', 'Связи'],
    ...(canDraw ? [['family', 'Родословная']] : []),
    ['books', 'В книгах'],
  ];
  let section = '';
  if (tab === 'family' && canDraw) {
    section =
      '<div id="cardPedigree"></div>' + groupLinks(relations(id, false, family)).html + evidence(id, family);
  } else if (tab === 'books') {
    const chapters = new Map();
    for (const { id, p } of rs) {
      if (!chapters.has(id)) chapters.set(id, new Set());
      chapters.get(id).add(p);
    }
    section = [...chapters].map(([key, paragraphs]) => {
      const c = chap[key];
      return '<article class="panel"><small>' + source(c) + '</small><h3><a href="#books/' +
        key + '">' + esc(c.title) + '</a></h3>' +
        (visible(c) ? '<p>' + esc(c.summary) + '</p><div class="chips">' +
          [...paragraphs].map(p => '<a class="chip" href="#books/' + key + '/' + p + '">§ ' + p + '</a>').join('') +
          '</div>' : '') + '</article>';
    }).join('') || empty('Прямых упоминаний не найдено.');
  } else {
    const edges = relations(id, true, family);
    const grouped =
      e.world === id ? { html: worldGroups(id, edges), more: false } : groupLinks(edges, tab ? Infinity : 4);
    section =
      (tab
        ? ''
        : '<p class="lead">' +
          esc(
            S.safe === 2
              ? 'Открыто по прочитанным главам. Полное описание доступно без строгого фильтра.'
              : e.desc,
          ) +
          '</p>') +
      (grouped.html || (tab ? empty('Связей по выбранным главам пока нет.') : '')) +
      (grouped.more ? '<a href="#person/' + id + '/links">Все связи →</a>' : '') +
      (tab ? evidence(id, family) : '');
  }
  root.innerHTML =
    '<div class="row spread"><button id="back" class="row">' +
    icon('back') +
    ' Назад</button>' +
    star('stars', id) +
    '</div><div class="profile"><aside>' +
    '<button class="portraitZoom" aria-label="Увеличить портрет" data-picture="' + id + '">' +
    art(e) + icon('expand') + '</button>' +
    '<p class="over">' +
    esc(e.kind) +
    '</p><h1>' +
    esc(nameOf(e)) +
    '</h1><p>' +
    esc(S.safe === 2 ? '' : e.role) +
    '</p>' +
    (mnemonics[id] && S.safe !== 2 ? '<blockquote>' + mnemonics[id] + '</blockquote>' : '') +
    '<small>' +
    esc(names.join(' · ')) +
    '</small></aside><div><div class="chips">' +
    tabs
      .map(
        ([k, t]) =>
          '<a class="chip ' +
          ((tab || '') === k ? 'active' : '') +
          '" href="#person/' +
          id +
          '/' +
          k +
          '">' +
          t +
          '</a>',
      )
      .join('') +
    '</div>' +
    (!tab ? atlasCard(e) : tab === 'links' && worldPoints[id] ? atlasResidents(e) : '') +
    section +
    '<div class="chips">' +
    (e.kind === 'Места' && e.world === id && plateAllowed(e)
      ? '<a class="chip" href="#tree/worlds/' + id + '">На карте миров</a>'
      : '') +
    (S.safe === 2 ? '' : '<a class="chip" href="#facts/atlas">Ассоциации</a>') +
    '<a class="chip" href="#study/' +
    id +
    '">Проверить себя</a></div></div></div>';
  if (matchMedia('(min-width:1000px)').matches) {
    const side = document.createElement('aside');
    side.className = 'directorySide';
    side.innerHTML = searchBox() + '<section id="results"></section>';
    const content = document.createElement('div');
    content.className = 'detailPane';
    content.append(...root.childNodes);
    root.append(side, content);
    root.classList.add('split');
    lookup(false);
  }
  if ($('#cardPedigree')) drawPedigree($('#cardPedigree'), id, family);
  $('#back').onclick = () => (history.state?.internal ? history.back() : go('people'));
}
function settings() {
  root.innerHTML =
    '<h1>Настройки</h1><section id="appearance" class="panel"></section><section class="panel"><h2>Спойлеры</h2>' +
    ['Без ограничений', 'Без спойлеров в фактах и тренировках', 'Строгий режим']
      .map(
        (t, i) =>
          '<label class="row"><input type="radio" name="safe" value="' +
          i +
          '" ' +
          (S.safe === i ? 'checked' : '') +
          '>' +
          t +
          '</label>',
      )
      .join('') +
    '<p class="muted">Строгий режим также скрывает описания, связи и события вне прочитанных глав. Отметьте их в разделе «Книги».</p></section><section class="panel"><h2>Перенос на другое устройство</h2><p>Копия содержит настройки, прогресс, закладки и избранное. EPUB нужно загрузить отдельно.</p><div class="chips"><button class="btn primary" id="dump">Скачать JSON</button><label class="btn">Восстановить<input hidden type="file" accept=".json" id="restore"></label></div></section><p class="muted">Данные хранятся в этом браузере. При очистке они могут исчезнуть.</p><a href="https://github.com/artwem/yggtree" target="_blank" rel="noopener">YGGTREE на GitHub ↗</a>';
  visuals.settings();
  document.querySelectorAll('[name=safe]').forEach(
    (x) =>
      (x.onchange = () => {
        S.safe = Number(x.value);
        S.chooseReadingMode = false;
        save();
        notify('Настройки сохранены');
      }),
  );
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
    try {
      let { yggtree, data } = JSON.parse(await e.target.files[0].text());
      if (
        yggtree !== 1 ||
        !['g', 's', 'all'].includes(data.scope) ||
        ![0, 1, 2].includes(data.safe) ||
        !['recent', 'read', 'stars', 'factStars'].every(
          (k) => Array.isArray(data[k]) && data[k].every((i) => typeof i === 'string'),
        ) ||
        !validCollections(data) ||
        !data.study ||
        typeof data.study !== 'object'
      )
        throw Error();
      if (Array.isArray(data.study) || !['auto', 'dark', 'light'].includes(data.theme)) throw Error();
      for (const k of ['cards', 'days', 'confusion', 'routes', 'modes'])
        if (data.study[k] && (typeof data.study[k] !== 'object' || Array.isArray(data.study[k])))
          throw Error();
      if (
        Object.values(data.study.cards || {}).some(
          (r) =>
            !r ||
            !Number.isInteger(r.stage) ||
            r.stage < 0 ||
            r.stage > 7 ||
            !Number.isFinite(r.due) ||
            !Number.isInteger(r.tries) ||
            !Number.isInteger(r.hits) ||
            (r.history && !Array.isArray(r.history)),
        )
      )
        throw Error();
      if (data.study.daily && !Array.isArray(data.study.daily.keys)) throw Error();
      if (data.positions && typeof data.positions !== 'object') throw Error();
      if (confirm('Заменить текущий прогресс и настройки данными из копии?')) {
        localStorage.setItem(key, JSON.stringify(data));
        location.reload();
      }
    } catch {
      notify('Не удалось прочитать копию YGGTREE');
    }
  };
}
function go(...args) {
  let h = '#' + args.filter((x) => x != null).join('/');
  if (location.hash === h) render();
  else {
    rememberPage();
    location.hash = h;
  }
}
function paint() {
  let dark = S.theme === 'dark' || (S.theme === 'auto' && matchMedia('(prefers-color-scheme:dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon');
  if ($('#appearance select[name=theme]')) $('#appearance select[name=theme]').value = S.theme;
  document.querySelector('meta[name=theme-color]').content = dark ? '#101918' : '#f8f6ee';
}
$('#theme').onclick = () => {
  S.theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  save();
  paint();
};
$('#scope').onchange = (e) => {
  S.scope = e.target.value;
  save();
  render().then(() => e.target.focus({ preventScroll: true }));
};
const menu = { home: 'Главная', people: 'Справочник', tree: 'Древо', events: 'События', more: 'Ещё' };
const extras = { gallery: 'Галерея', books: 'Книги', facts: 'Факты', study: 'Тренировки', settings: 'Настройки' };
function more() {
  root.innerHTML = '<h1>Ещё</h1><div class="duo">' + Object.entries(extras).map(([k, title]) =>
    '<a class="panel row" href="#' + k + '">' + icon(k === 'gallery' ? 'compass' : k === 'settings' ? 'tune' : k) + title + icon('right') + '</a>'
  ).join('') + '</div>';
}

// Each history entry owns its return state. Menu links also resume the last visit in this tab.
const visits = new Map();
let lastTree = '#tree', nextSelection, nextLayers;
const controls = 'a, button, summary, input, select, [tabindex]';
function sectionRoute(hash) {
  return hash === '#facts/' ? '#facts' : hash || '#home';
}
function rememberPage() {
  if (root.dataset.route !== location.hash) return;
  const dialog = $('.treeViewer[open]');
  if (dialog) {
    saveTree({ view: dialog.snapshot() });
    if (location.hash.startsWith('#tree')) {
      lastTree = location.hash;
      const tree = { ...treeState(), view: null, lastView: dialog.snapshot() };
      visits.set(lastTree, { ...history.state, tree });
    }
    return;
  }
  saveForest();
  const route = sectionRoute(location.hash);
  const active = document.activeElement;
  const state = {
    ...history.state,
    scroll: scrollY,
    filter: treeFilter(),
    limits: [...root.querySelectorAll('.searchGroup')].map(d => d.limit),
    opened: [...root.querySelectorAll('details')].map(d => d.open),
    map: $('.mapFrame')?.snapshot(),
    side: $('.directorySide')?.scrollTop,
    strip: $('.portraits')?.scrollLeft,
    focusIndex: [...root.querySelectorAll(controls)].indexOf(active),
  };
  history.replaceState(state, '');
  if (route.startsWith('#tree')) lastTree = route;
  if (!route.startsWith('#study') && !route.startsWith('#person')) visits.set(route, state);
}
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
enableTabTaps($('#nav'));
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.closest('#sheet') || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (a.closest('#viewer')) $('#viewer').close();
  if (a.matches('.relGroup a, .worldGroup a[href^="#person/"], .pair a, .comparison a[href^="#person/"]')) {
    e.preventDefault();
    const context = a.closest('.relGroup, .worldGroup, .comparison section')?.querySelector('h3, summary')?.firstChild.textContent;
    const center = $('#nearby') ? nameOf(db[$('#from').value]) + ' · ' : '';
    preview(a.hash.split('/')[1], center + (context || 'Не перепутай'), a);
    return;
  }
  if (a.hash === '#tree' && location.hash.startsWith('#tree/')) {
    e.preventDefault();
    window.scrollTo(0, 0);
    return;
  }
  nextLayers = a.matches('.node[href^="#tree/close/"]')
    ? [...root.querySelectorAll('.layers input:checked')].map(x => x.value) : undefined;
  if (a.matches('.entry, .portraits a')) {
    nextSelection = [...a.parentElement.querySelectorAll('a[href^="#person/"]')].map(x => x.hash.split('/')[1]);
  } else if (a.closest('.profile') && a.hash.startsWith('#person/' + location.hash.split('/')[1] + '/')) {
    nextSelection = history.state?.selection;
  } else if (a.id !== 'openEntry') nextSelection = undefined;
  rememberPage();
}, true);
function restorePage(state) {
  if (state.filter === treeFilter()) {
    root.querySelectorAll('details').forEach((d, i) => {
      if (state.opened?.[i] != null) d.open = state.opened[i];
    });
    for (const btn of root.querySelectorAll('.toggleGroups'))
      if (!btn.parentElement.parentElement.querySelector('details:not([open])')) btn.textContent = 'Свернуть все';
    if ($('.directorySide')) $('.directorySide').scrollTop = state.side || 0;
    if ($('.portraits')) $('.portraits').scrollLeft = state.strip || 0;
    if (!$('.treeViewer[open]')) {
      const control = root.querySelectorAll(controls)[state.focusIndex];
      control?.focus({ preventScroll: true });
    }
  }
  window.scrollTo(0, state.scroll || 0);
}
let initialLayoutReady = false;
async function render() {
  $('#sheet')?.remove();
  document.querySelector('.treeViewer[open]')?.dismiss();
  if (location.hash === '#tree/time') history.replaceState(history.state, '', '#events');
  root.dataset.route = location.hash;
  let [page, id, extra] = location.hash.slice(1).split('/');
  page ||= 'home';
  const current = page === 'person' ? 'people' : Object.hasOwn(menu, page) ? page : 'more';
  const scope = $('#scope');
  $('#sourceBar').append(scope);
  scope.value = S.scope;
  $('#nav').innerHTML = Object.entries(menu)
    .map(
      ([k, v]) =>
        '<a draggable="false" href="#' +
        k +
        '" ' +
        (current === k ? 'aria-current="page"' : '') +
        '>' +
        icon(k === 'events' ? 'hourglass' : k) +
        v +
        '</a>',
    )
    .join('');
  root.className = 'wrap';
  root.replaceChildren();
  root.onclick = null;
  document.title = (menu[page] || extras[page] || 'Атлас') + ' · YGGTREE';
  if (page === 'saved') savedPage(id);
  else if (page === 'books') {
    const route = location.hash;
    await renderBooks(root, id, Number(extra) || undefined);
    if (location.hash !== route) return;
  } else if (page === 'tree') renderTree(root, id, extra);
  else if (page === 'study') renderStudy(root, id, extra);
  else (({ settings, more, gallery: atlasGallery, events, person, people: directory, facts, __proto__: null })[page] || home)(id, extra);
  $('.searchRow')?.append(scope);
  visuals.screen(page, id, extra);
  const results = $('#results');
  if (results?.pending) {
    await results.pending;
    if (!results.isConnected) return;
  }
  const state = history.state || {};
  // Wait for the final line heights before restoring a long list on reload.
  if (state.scroll && (document.readyState !== 'complete' || !initialLayoutReady)) {
    const content = root.firstElementChild;
    await new Promise(resolve => requestAnimationFrame(resolve));
    await document.fonts.ready;
    if (!content?.isConnected) return;
  }
  restorePage(state);
  if (state.sheet && state.search) openSearch(state.search);
  initialLayoutReady = true;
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
history.scrollRestoration = 'manual';
addEventListener(
  'scroll',
  () => {
    if (initialLayoutReady && history.state?.ready) history.replaceState({ ...history.state, scroll: scrollY }, '');
  },
  { passive: true },
);
addEventListener('resize', () => {
  for (const canvas of document.querySelectorAll('.canvas')) canvas.dispatchEvent(new Event('refit'));
});

addEventListener('popstate', () => {
  if (history.state?.search && root.dataset.route === location.hash) {
    openSearch(history.state.search);
    return;
  }
  const panel = $('#sheet');
  if (panel) {
    panel.close();
    panel.remove();
    return;
  }
  const dialog = document.querySelector('.treeViewer[open]');
  if (dialog) {
    if (location.hash === root.dataset.route && treeState()) saveTree({ lastView: dialog.snapshot() });
    dialog.dismiss();
  } else if (treeState()?.view && location.hash === root.dataset.route) render();
});
addEventListener('hashchange', e => {
  if (e.newURL !== location.href) return;
  if (!history.state) {
    const route = location.hash === '#tree' ? lastTree : sectionRoute(location.hash);
    const state = { ...visits.get(route), ready: true, internal: true };
    if (route.startsWith('#tree/close/') && nextLayers)
      state.tree = { filter: treeFilter(), path: { active: nextLayers } };
    nextLayers = undefined;
    if (route.startsWith('#person/')) {
      state.selection = nextSelection;
      state.query = visits.get('#people')?.query;
    }
    history.replaceState(state, '', route);
  }
  nextSelection = undefined;
  render();
});
history.replaceState({ ...history.state, ready: true }, '');
$('#discover').onclick = () => openSearch();
visuals.init();
render();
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
    .catch(() => notify('Офлайн-режим недоступен. Проверьте подключение.'));
