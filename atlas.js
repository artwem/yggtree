'use strict';
// Percentages on the continuous plate. The list below it is also a keyboard alternative.
const worldPoints = {
  asgard:[50,13], vanaheim:[81,22], alfheim:[16,22],
  jotunheim:[16,44], midgard:[50,51], svartalfheim:[84,46],
  niflheim:[15,75], helheim:[50,78], muspelheim:[83,75],
};
// A relation can only appear with its own source, even if both endpoints are known.
const plateNotes = {
  mjolnir:[
    ['g12',139,'Тор получает молот из кузницы Эйтри. После броска молот возвращается в руку.','thor eitri'],
    ['s9',34,'Молот Синдри возвращается к Тору после удара.','thor eitri'],
    ['s22',14,'После гибели богов молот носит Магни.','magni'],
  ],
  gungnir:[
    ['g12',108,'Сыновья Ивальди делают для Одина копьё с рунами, которое не знает промаха.','odin ivaldisons'],
    ['s9',15,'Братья Ивальди изготовили для Одина безошибочное копьё.','odin ivaldisons'],
  ],
  draupnir:[
    ['g12',125,'Из кузницы Эйтри кольцо попадает к Одину. Каждую девятую ночь оно приносит восемь золотых обручей.','odin eitri'],
    ['s9',27,'Синдри делает для Одина кольцо, от которого каждые девять дней отделяются восемь таких же.','odin eitri'],
    ['g33',83,'Один кладёт кольцо на погребальный костёр Бальдра.','odin baldr'],
  ],
  brisingamen:[
    ['g47',21,'Знаменитое украшение Фрейи.','freya'],
    ['g17',80,'Хеймдалль предлагает надеть ожерелье Фрейи на Тора, чтобы выдать его за невесту.','freya thor'],
    ['s13',22,'Услышав о требовании Трима, Фрейя в гневе разрывает ожерелье.','freya'],
  ],
  gram:[['s34',44,'Регин перековывает обломки меча Сигмунда для Сигурда. Новый клинок разрубает наковальню.','sigurd regin sigmund']],
  skidbladnir:[
    ['g12',121,'Сыновья Ивальди дарят Фрейру складной корабль. Ветер всегда дует ему в паруса.','freyr ivaldisons'],
    ['s9',37,'Корабль братьев Ивальди достаётся Фрейру. Его можно сложить и убрать за пояс.','freyr ivaldisons'],
  ],
  gleipnir:[
    ['g16',74,'Скирнир отправляется к карликам за путами. Тонкую ленту из шести невозможных вещей Фенрир порвать не может.','skirnir dwarves fenrir'],
    ['s8',43,'Скирнир приносит асам цепь работы гномов. Она удерживает Фенрира.','skirnir dwarves fenrir'],
  ],
  gjallarhorn:[
    ['g11',13,'Из рога Мимира Один пьёт воду источника мудрости.','mimir odin'],
    ['g11',20,'От Одина рог переходит к Хеймдаллю.','odin heimdall'],
    ['s7',26,'Рог стража Хеймдалля слышен во всех мирах.','heimdall'],
    ['s22',10,'Хеймдалль трубит, созывая богов на битву.','heimdall'],
  ],
};
const companions = [
  ['thor','megingjord','g2',17], ['thor','megingjord','s7',22],
  ['odin','hlidskjalf','g2',12], ['odin','hlidskjalf','s7',6],
  ['heimdall','hofud','g44',56], ['freya','falcon','g17',15], ['freya','falcon','s7',36],
  ['freyr','freysword','g29',85], ['sif','hair','g12',20], ['sif','hair','s9',1],
  ['idunn','apples','g23',1], ['idunn','apples','s7',37],
  ['baldr','hringhorni','g33',76], ['baldr','hringhorni','s19',33],
  ['vidar','shoe','g44',53], ['vidar','shoe','s22',13], ['baugi','rati','g18',98],
  ['hymir','cauldron','g32',9], ['hymir','cauldron','s20',11],
  ['surtr','flamesword','g44',41], ['surtr','flamesword','s22',14],
  ['sigyn','bowl','g40',108], ['sigyn','bowl','s21',39],
  ['hel','hunger thirst bed','g16',39], ['andvari','andvaranaut','s35',42],
  ['volund','mimung','s46',45], ['grid','gridstaff','s16',50],
  ['odin','huginn muninn','g2',11], ['odin','geri freki','s7',14],
  ['odin','sleipnir','g15',152], ['odin','sleipnir','s11',46],
  ['thor','tanngrisnir tanngnjostr','g19',4], ['freyr','gullinbursti','g29',7],
  ['sigurd','grani','s34',27], ['freyr','skirnir','g29',10],
];
const categories = { events:'События', portraits:'Портреты', creatures:'Существа', items:'Предметы', worlds:'Миры' };
function plateFile(id, full = false) {
  return 'assets/' + (full ? 'original' : 'plate') + '-v1-' + id + '.webp';
}
function hasPlate(e) {
  return e.kind === 'Существа' || !!(worldPoints[e.id] || peoples[e.id] || plateNotes[e.id]);
}
function plateAllowed(e) {
  return eligible(e) && (!S.safe || refs(e).some(r => visible(chap[r.id])));
}
function atlasItems(kind) {
  if (kind === 'events') return availableEvents().filter(e => e.image);
  return entities().filter(e => imageKnown(e) && (
    kind === 'worlds' ? !!worldPoints[e.id] :
    kind === 'items' ? e.kind === 'Предметы' :
    kind === 'creatures' ? e.kind === 'Существа' :
    kind === 'portraits' && (['Боги','Герои','Великаны'].includes(e.kind) || peoples[e.id])
  ));
}
function plateThumb(e) {
  return hasPlate(e) ? '<img loading="lazy" alt="" src="' + plateFile(e.id) + '">' : art(e);
}
function plateButton(e, kind) {
  return '<button class="plateButton" data-plate="' + e.id + '" data-category="' + kind +
    '" aria-label="Увеличить · ' + esc(nameOf(e)) + '">' + plateThumb(e) + '</button>';
}
function atlasGallery(kind) {
  if (!Object.hasOwn(categories, kind)) kind = 'events';
  const tabs = Object.entries(categories).map(([k,label]) =>
    `<a class="chip${k === kind ? ' active' : ''}" ${k === kind ? 'aria-current="page"' : ''} href="#gallery/${k}">${label}</a>`
  ).join('');
  const cards = atlasItems(kind).map(e => {
    const scene = kind === 'events';
    return '<figure>' + (scene ? visuals.picture(e,false) : plateButton(e,kind)) +
      '<figcaption>' + (scene ? eventAnchor(e) : link(e.id)) +
      (scene ? star('sceneStars',e.starId) : star('stars',e.id)) + '</figcaption></figure>';
  }).join('');
  root.innerHTML = '<h1>Галерея</h1>' + atlasScope() + '<div class="chips">' + tabs + '</div>' +
    (cards ? '<div class="atlasGrid">' + cards + '</div>' : empty('В этой подборке нет доступных изображений.') + '<a href="#books">Выбрать главы</a>');
  bindAtlasScope();
}
function renderWorldMap(host, id) {
  const worlds = Object.keys(worldPoints).filter(i => eligible(db[i]) && plateAllowed(db[i]));
  host.innerHTML = worldPlate(worlds, id);
  if (!worlds.length || id && !worlds.includes(id)) {
    host.insertAdjacentHTML('afterbegin', '<p class="muted">Карта ограничена выбранными книгами и прочитанными главами. ' +
      '<a href="#settings">Настройки</a></p>');
    return;
  }
  if (!id) return;
  recordVisit('tree/worlds/' + id);
  const e = db[id];
  const stories = availableStories().filter(event => event.versions.some(v =>
    v.places.some(place => place === id || db[place]?.world === id && eligible(db[place]))));
  const chapters = visibleRefs(e).map(({ id }) =>
    '<a class="chip" href="#books/' + id + '">' + esc(source(chap[id]) + ' · ' + chap[id].title) + '</a>');
  host.insertAdjacentHTML('beforeend', '<section id="worldInfo" class="panel" tabindex="-1">' +
    heading(esc(nameOf(e)), 'person/' + id, 'Карточка') +
    (S.safe ? '' : '<p>' + articleText(descriptionOf(e), { self: id }) + '</p>') +
    (stories.length ? '<h3>Истории</h3>' + stories.map(event =>
      '<p><a href="#events/' + event.id + '">' + esc(event.title) + '</a></p>').join('') : '') +
    atlasResidents(e) + worldGroups(id, relations(id, true)) +
    (chapters.length ? '<details class="worldGroup"><summary>В книгах</summary><div class="chips">' +
      chapters.join('') + '</div></details>' : '') + '</section>');
  if (history.state?.scroll == null) {
    const panel = host.querySelector('#worldInfo');
    requestAnimationFrame(() => {
      if (!panel.isConnected) return;
      panel.focus({ preventScroll: true });
      panel.scrollIntoView({ block: 'start' });
    });
  }
}

function worldPlate(worlds, current) {
  if (!worlds.length) return empty('Нет доступных миров.');
  const anchors = points => worlds.map(id => {
    const [x,y] = worldPoints[id];
    return '<a href="#tree/worlds/' + id + '" class="' + (current === id ? 'current ' : '') +
      (points ? 'worldPoint' : 'chip') + '" ' + (current === id ? 'aria-current="location" ' : '') + 'aria-label="' + esc(nameOf(db[id])) +
      '" style="left:' + x + '%;top:' + y + '%">' + (points ? '' : esc(nameOf(db[id]))) + '</a>';
  }).join('');
  const mask = worlds.length === 9 ? '' : worlds.map(id => {
    const [x,y] = worldPoints[id];
    return 'radial-gradient(ellipse 16% 12% at ' + x + '% ' + y + '%,black 65%,transparent)';
  }).join(',');
  return '<p class="muted">Расположение миров на Иггдрасиле условно.</p>' +
    '<div class="worldMap"><div class="worldPaint" style="mask-image:' + mask + '"></div>' + anchors(true) + '</div><div class="chips worldList" role="group" aria-label="Список миров">' + anchors(false) + '</div>';
}

// Sources for details visible in the paintings, independent of the first name mention.
const imageChapters = {
  norns:'g10 s7', aesir:'g2 s7', vanir:'g10 s10', elves:'g10 s5', dwarves:'g12 s9',
  jotnar:'g10 s3', valkyries:'g47 s7 s38', fafnir:'s35 s37', andvari:'s35',
  skirnir:'g29', regin:'s34', brokk:'g12 s9', eitri:'g12 s9', modgud:'g33 s19',
  svadilfari:'g15 s11', skoll:'s6 s22', hati:'s6 s22', heidrun:'g29 s7',
  nidhogg:'g10 s7', ratatosk:'g10 s7', audhumla:'g6 s3', alvis:'s18',
  fjalar:'g18 s10', galar:'g18 s10', grani:'s34', sleipnir:'g15 s11 s7',
};
function imageKnown(e) {
  return plateAllowed(e) && (!S.safe || !imageChapters[e.id] ||
    imageChapters[e.id].split(' ').some(c => visible(chap[c])));
}
const peoples = {
  aesir:[['g10',12,'odin'],['s7',19,'odin'],['s7',23,'thor']],
  vanir:[['g29',3,'freyr'],['s10',6,'njord freya freyr']],
  jotnar:[['g6',17,'ymir bergelmir'],['s3',10,'bergelmir'],['s15',3,'hrungnir']],
  dwarves:[['g12',47,'brokk eitri'],['s9',18,'brokk eitri'],['g18',23,'fjalar galar'],['s10',7,'fjalar galar'],['s18',5,'alvis']],
  elves:[['g29',10,'skirnir']], norns:[['g10',22,'urd verdandi skuld'],['s6',2,'urd verdandi skuld']],
  valkyries:[['s24',6,'ljod'],['s38',19,'brynhild']],
};
function inhabitantRows(id) {
  const rows = [];
  for (const book of ['g','s']) {
    for (const [who,[world,c,p]] of Object.entries(RESIDENTS[book])) {
      if (!visible(chap[c])) continue;
      const other = id === world ? who : id === who ? world : null;
      if (other && eligible(db[other])) rows.push([other,c,p]);
    }
  }
  return rows;
}
function atlasResidents(e) {
  const rows = inhabitantRows(e.id);
  if (!rows.length) return '';
  const label = worldPoints[e.id] ? 'Обитатели и стражи' : 'Миры';
  const grouped = new Map();
  for (const [other,c,p] of rows) {
    if (!grouped.has(other)) grouped.set(other,[]);
    grouped.get(other).push(citation([c,p]));
  }
  const body = [...grouped].map(([other,sources]) =>
    '<p>' + link(other) + ' <small>' + sources.join(' · ') + '</small></p>').join('');
  return grouped.size > 5
    ? '<details class="atlasSection"><summary>' + label + ' · ' + grouped.size + '</summary>' + body + '</details>'
    : '<section class="atlasSection"><h3>' + label + '</h3>' + body + '</section>';
}
const atlasSections = {
  characters: { title: 'Персонажи', kinds: ['Боги', 'Великаны', 'Герои'], cover: 'odin', icon: 'people' },
  worlds: { title: 'Миры', kinds: ['Места'], cover: 'asgard', icon: 'compass' },
  creatures: { title: 'Существа', kinds: ['Существа'], cover: 'sleipnir', icon: 'facts' },
  items: { title: 'Предметы', kinds: ['Предметы'], cover: 'mjolnir', icon: 'diamond' },
  peoples: { title: 'Народы', kinds: ['Народы'], cover: 'aesir', icon: 'tree' },
};

function atlasTiles() {
  const tiles = Object.entries(atlasSections).map(([id, section]) => {
    const e = db[section.cover];
    const cover = imageKnown(e) ? plateThumb(e) : icon(section.icon);
    return `<a href="#people/${id}">${cover}<b>${section.title}</b></a>`;
  });
  tiles.push('<a href="#gallery">' + icon('expand') + '<b>Галерея</b></a>');
  return '<nav class="atlasTiles" aria-label="Разделы атласа">' + tiles.join('') + '</nav>';
}

function atlasScope() {
  if (S.scope === 'all') return '';
  const label = S.scope === 's' ? 'Светланов' : 'Гейман';
  return `<button class="chip" data-reset-source aria-label="Источник — ${label}. Показать обе книги">${label} ×</button>`;
}

function bindAtlasScope() {
  const reset = root.querySelector('[data-reset-source]');
  if (reset) reset.onclick = () => {
    setScope('all');
    render();
  };
}

function home() {
  const recent = S.recent.map(id => db[id]).filter(e => e && eligible(e)).slice(0, 6);
  const intro = [...new Set([...portraits.map(id => db[id]), ...entities()])]
    .filter(e => e && atlasSections.characters.kinds.includes(e.kind) && eligible(e)).slice(0, 6);
  const people = recent.length ? recent : intro;
  const neutral = S.chooseReadingMode && !S.safe;
  const welcome = `<div class="atlasWelcome">
    <strong>Читаете книгу?</strong>
    <span>Скройте события из непрочитанных глав.</span>
    <div class="chips"><button id="startReading" class="chip">${icon('shield')}Включить защиту</button>
    <button id="openAtlas" class="chip">Показать всё</button></div></div>`;
  root.innerHTML = '<div class="searchRow"><button class="find row" id="query" data-global-search aria-haspopup="dialog">' +
    icon('search') + 'Поиск по атласу</button>' + atlasScope() + '</div>' +
    '<div id="landing">' + (neutral ? welcome : visuals.feature()) +
    (people.length ? heading(recent.length ? 'Недавние' : 'Знакомство с героями') +
      '<div class="portraits">' + people.map(e =>
        `<a href="#person/${e.id}">${art(e)}<b>${esc(nameOf(e))}</b></a>`
      ).join('') + '</div>' :
      '<a class="panel row" href="#books">Выбрать прочитанные главы' + icon('right') + '</a>') +
    atlasTiles() + '</div>';
  if (neutral) {
    $('#startReading').onclick = () => {
      setProtection(2);
      go('books');
    };
    $('#openAtlas').onclick = () => {
      setProtection(0);
      render();
    };
  }
  bindAtlasScope();
  $('#query').onclick = () => openSearch($('#query'));
}

function directory(id) {
  const section = Object.hasOwn(atlasSections, id) ? atlasSections[id] : null;
  // Old fact collections lead to the relevant catalog entries. The actual
  // comparison or memory aid now lives in each article.
  const subset = id === 'pairs' && !S.safe ? new Set(PAIRS.filter(([a,b]) =>
    pairInScope(a,b) && eligible(db[a]) && eligible(db[b])).flatMap(([a,b]) => [a,b])) :
    id === 'hints' && !S.safe && S.scope === 'all' ? new Set(Object.keys(mnemonics)) : null;
  const kinds = section?.kinds || [...new Set(DATA.filter(e => !subset || subset.has(e.id)).map(e => e.kind))];
  const filters = kinds.length > 1 ? '<div class="chips">' + ['', ...kinds].map(k =>
    `<button class="chip" data-kind="${k}">${k || 'Все'}</button>`).join('') + '</div>' : '';
  root.innerHTML = `<h1>${section?.title || 'Каталог'}</h1>` +
    (subset ? '<p class="muted">' + (id === 'pairs' ? 'Сравнения «Не перепутай» находятся в карточках.' :
      'Подсказки для запоминания находятся в подробностях карточек.') + ' <a href="#people">Весь каталог →</a></p>' : '') +
    (id === 'worlds' ? '<a class="panel row" href="#tree/worlds">' + icon('compass') + 'Карта Иггдрасиля' + icon('right') + '</a>' : '') +
    searchBox() + filters +
    '<div class="row spread"><span class="muted" role="status" id="catalogCount"></span><button class="chip" data-view></button></div>' +
    '<section id="results"></section>';
  const input = $('#query');
  const results = $('#results');
  const toggle = root.querySelector('[data-view]');
  input.value = history.state?.query || '';
  function layout() {
    const compact = S.layout === 'list';
    results.dataset.layout = compact ? 'list' : 'gallery';
    toggle.dataset.view = compact ? 'gallery' : 'list';
    toggle.textContent = compact ? 'Плитка' : 'Список';
    toggle.setAttribute('aria-label', compact ? 'Показать плиткой' : 'Показать списком');
  }
  function update() {
    const kind = kinds.includes(history.state?.kind) ? history.state.kind : '';
    const records = ranked(input.value, kind).filter(([e]) =>
      (!section || kinds.includes(e.kind)) && (!subset || subset.has(e.id)));
    $('#catalogCount').textContent = 'Найдено · ' + records.length;
    results.innerHTML = records.length
      ? '<div class="entries">' + records.map(([e]) => line(e)).join('') + '</div>'
      : empty('Совпадений нет. Попробуйте другое написание или измените фильтры.');
    root.querySelectorAll('[data-kind]').forEach(button => {
      const active = kind === button.dataset.kind;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active);
    });
  }
  toggle.onclick = () => {
    S.layout = S.layout === 'list' ? 'gallery' : 'list';
    layout();
    save();
  };
  results.onclick = e => {
    if (e.target.closest('.entry')) recentQueries(input.value);
  };
  input.oninput = () => {
    atlasNav.patch({ query: input.value });
    update();
  };
  root.querySelectorAll('[data-kind]').forEach(button => {
    button.onclick = () => {
      atlasNav.patch({ kind: button.dataset.kind });
      update();
    };
  });
  layout();
  update();
}
