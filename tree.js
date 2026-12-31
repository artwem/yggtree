'use strict';
// A single projection of the two editions feeds cards, diagrams and quiz options.
function kinship(restrict = S.safe === 2) {
  const records = new Map(),
    residents = new Map();
  function add(a, b, label, src) {
    if (!db[a] || !db[b] || a === b) return;
    if (restrict && (!src || !S.read.includes(src[0]))) return;
    if (!records.has(a)) records.set(a, []);
    let row = records.get(a).find((r) => r[0] === label && r[1] === b);
    if (!row) {
      row = [label, b, []];
      records.get(a).push(row);
    }
    if (src && !row[2].some(([c, p]) => c === src[0] && p === src[1])) row[2].push(src);
  }
  function parent(child, p, src) {
    add(child, p, 'Родитель', src);
    add(p, child, 'Ребёнок', src);
  }
  function pair(a, b, src) {
    add(a, b, 'Пара', src);
    add(b, a, 'Пара', src);
  }
  const married = new Set();
  for (const book of S.scope === 'all' ? ['g', 's'] : [S.scope]) {
    const index = KIN[book];
    for (const table of ['parents', 'partners', 'links']) {
      for (const [a, values] of Object.entries(index[table]))
        for (const [b, value] of Object.entries(values)) {
          const sources = index.evidence[table + '/' + a + '/' + b] || [value.slice(-2)];
          if (restrict && sources.some(([c]) => !S.read.includes(c))) continue;
          for (const src of sources) {
            if (table === 'parents') parent(a, b, src);
            else if (table === 'partners') {
              pair(a, b, src);
              if (index.married[a]?.[b]) married.add(a + '/' + b);
            } else add(a, b, value[0], src);
          }
        }
    }
    for (const [a, [world, c]] of Object.entries(RESIDENTS[book])) {
      if (restrict && !S.read.includes(c)) continue;
      if (!residents.has(world)) residents.set(world, new Set());
      residents.get(world).add(a);
    }
  }
  for (const [id, rows] of records)
    for (const row of rows) {
      if (row[0] === 'Пара' && married.has(id + '/' + row[1])) row[0] = 'Супруги';
    }
  return { records, residents };
}
function isKin(a, k, b) {
  return (
    onlyKin.test(k) ||
    ['g', 's'].some(
      (book) =>
        KIN[book].links[a]?.[b] ||
        KIN[book].parents[a]?.[b] ||
        KIN[book].parents[b]?.[a] ||
        KIN[book].partners[a]?.[b],
    )
  );
}
const onlyKin =
  /^(?:Отец|Мать|Родич|Родители|Брат|Сестра|Дядя|Сёстры|Внук|Дед|Отчим|Сыновья|Дочь|Сын|Племянник|Пасынок|Жена|Муж)$/;
function relations(id, all, index = kinship(), include = eligible, stories = S.safe !== 2) {
  const e = db[id];
  if (!e) return [];
  const out = (index.records.get(id) || []).filter(([, i]) => include(db[i]));
  function add(k, i) {
    if (i === id || !db[i] || !include(db[i]) || out.some(([l, j]) => j === i && l === k)) return;
    out.push([k, i, []]);
  }
  if (all) {
    if (stories)
      for (const [label, b] of e.links) {
        if (
          isKin(id, label, b) ||
          (S.scope === 'g' && label.includes('Светланова')) ||
          (S.scope === 's' && label.includes('Геймана'))
        )
          continue;
        if (!out.some(([k, i]) => i === b && k === label)) add(label, b);
      }
    for (const [world, set] of index.residents) {
      if (set.has(id)) add('Живёт в', world);
      if (world === id) for (const i of set) if (!out.some((r) => r[1] === i)) add('Обитатель', i);
    }
    if (stories) {
      if (e.world && !out.some((r) => r[1] === e.world)) add('Связанный мир', e.world);
      for (const x of DATA) {
        if (x.id === id || out.some((r) => r[1] === x.id)) continue;
        if (x.world === id)
          add(
            { Места: 'Место', Предметы: 'Предмет', Народы: 'Народ', События: 'Событие' }[x.kind] ||
              'Связанные персонажи',
            x.id,
          );
        else
          for (const [k, i] of x.links)
            if (
              i === id &&
              !isKin(x.id, k, id) &&
              !(S.scope === 'g' && k.includes('Светланова')) &&
              !(S.scope === 's' && k.includes('Геймана'))
            )
              add('← ' + k, x.id);
      }
    }
  }
  return out;
}
// A confirmed entry survives Back and tab switches, never a reload or a change
// of source. Opening the article or a chapter still runs normal access checks.
const treeSession = Date.now();
function renderTree(root, mode, id) {
  if (mode === 'worlds') return renderWorldMap(root, id);
  if (S.safe && treeState()?.confirmed !== treeSession) {
    root.innerHTML = '<section class="panel gtWarning"><h1>Великое древо</h1>' +
      '<p>Здесь видны все связи из выбранных книг, даже из непрочитанных глав. Возможны спойлеры.</p>' +
      '<p>В остальных разделах защита останется включённой.</p>' +
      '<div class="chips"><button class="btn primary" data-confirm>Показать древо</button>' +
      '<button class="btn" data-return>Вернуться</button></div></section>';
    root.querySelector('[data-confirm]').onclick = () => {
      saveTree({ confirmed: treeSession });
      render();
    };
    root.querySelector('[data-return]').onclick = () => {
      if (history.state.internal) atlasNav.back();
      else {
        history.replaceState({ ready: true, pageKey: Date.now() }, '', '#home');
        render();
      }
    };
    return;
  }
  root.innerHTML = '<div id="greatTree"></div>';
  greatTree(root.firstElementChild, id, history.state?.legacyTreeMode || mode);
}

const worldThemes = {
  midgard: [
    ['Первые люди и новый мир', 'ask embla lif lifthrasir'],
    ['Небо, солнце и луна', 'sol mani mundilfari glen skoll hati nordri sudri vestri austri'],
    ['Боги и люди', 'gylfi vala egil thjalfi roskva groa aurvandil fjolnir'],
    ['Море и пир Эгира', 'aegir ran jormungandr fimafeng eldir'],
    [
      'Вольсунги и Сигмунд',
      'sigi skadiman bredi rerir ljod volsung signy siggeir sigmund sinfjotli borghild roar svinta',
    ],
    ['Юность Сигурда', 'gilimi hjordis lingi hjalprek alf sigurd grani'],
    ['Клад и дракон', 'hreidmar otr fafnir regin andvari'],
    ['Брунхильд и Гьюкинги', 'brynhild agnar hjalmgunnar gjuki krimhild gudrun gunnar hogni guttorm'],
    ['Атли и его гости', 'atli glaumvor kostbera vingi'],
    ['Сказание о Велунде', 'volund slagfid egilarcher mime nidud bodvild amiliag vadi'],
  ],
  asgard: [
    ['Один и его дом', 'odin frigg baldr hodr nanna hermod forseti vidar vali rind grid jord'],
    ['Тор и его семья', 'thor sif ullr magni modi thrud jarnsaxa'],
    ['Локи и его семья', 'loki sigyn valiloki narvi'],
    ['Ваны в Асгарде', 'njord freya freyr kvasir'],
    ['Боги и хранители', 'tyr heimdall bragi idunn hoenir'],
    ['Богини Асгарда', 'eir lofn var vor sjofn syn fulla saga hlin gna gefjon'],
    ['Путешествие Гюльфи', 'har jafnhar thridi'],
    [
      'Кони и другие спутники',
      'sleipnir svadilfari huginn muninn geri freki tanngrisnir tanngnjostr gullinbursti gullfaxi',
    ],
    ['Сокровища богов', 'mjolnir megingjord gungnir draupnir hlidskjalf gjallarhorn hofud brisingamen'],
  ],
  jotunheim: [
    ['Утгард и испытания', 'utgardloki logi hugi elli'],
    ['Мёд поэтов', 'gilling baugi suttung gunnlod'],
    ['Родичи богов', 'angrboda grid jarnsaxa thjazi skadi gymir aurboda gerd'],
    ['Противники Тора', 'thrym hymir hrungnir geirrod'],
  ],
};
function worldGroups(id, edges) {
  const themes = worldThemes[id] || [];
  const buckets = new Map(),
    seen = new Set(),
    resident = new Set(inhabitantRows(id).map(([who]) => who));
  for (const [, i] of edges) {
    if (seen.has(i) || resident.has(i)) continue;
    seen.add(i);
    const x = db[i],
      topic = themes.find(([, keys]) => keys.split(' ').includes(i));
    const label = topic?.[0] || x.kind;
    if (!buckets.has(label)) buckets.set(label, []);
    buckets.get(label).push(i);
  }
  const priority = [
    'Народы',
    'Места',
    ...themes.map(([label]) => label),
    'Боги',
    'Великаны',
    'Герои',
    'Существа',
    'Предметы',
    'События',
  ];
  const blocks = [...buckets].sort(([a], [b]) => priority.indexOf(a) - priority.indexOf(b));
  if (!blocks.length) return '';
  return (
    '<div class="worldGroups"><div class="row spread"><h3>Связаны с миром · ' +
    seen.size +
    '</h3>' +
    (blocks.length > 2 ? '<button class="toggleGroups">Раскрыть все</button>' : '') +
    '</div>' +
    blocks
      .map(
        ([title, items], n) =>
          '<details class="worldGroup" ' +
          (blocks.length <= 3 || n === 0 ? 'open' : '') +
          '><summary>' +
          esc(title) +
          '<span>' +
          items.length +
          '</span></summary><div class="chips">' +
          items
            .sort((a, b) => nameOf(db[a]).localeCompare(nameOf(db[b]), 'ru'))
            .map((i) => link(i, nameOf(db[i])))
            .join('') +
          '</div></details>',
      )
      .join('') +
    '</div>'
  );
}
document.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.toggleGroups');
  if (!btn) return;
  const list = Array.from(btn.parentElement.parentElement.querySelectorAll('details'));
  const open = list.some((el) => !el.open);
  for (const el of list) el.open = open;
  btn.textContent = open ? 'Свернуть все' : 'Раскрыть все';
});
function treeFilter() {
  return JSON.stringify([S.scope, S.safe, S.safe ? S.read : []]);
}
function treeState() {
  const tree = history.state?.tree;
  return tree?.filter === treeFilter() ? tree : null;
}
function saveTree(patch) {
  const tree = { ...treeState(), filter: treeFilter(), ...patch };
  atlasNav.patch({ scroll: scrollY, tree });
}
const layers = { kin: 'Родство', allies: 'Союзники', foes: 'Противники', objects: 'Предметы', places: 'Места', events: 'Общие события' };
const documented = [
  ['allies', 'hrungnir', 'mokkurkalfi', 'Союзник', 'Союзник', ['s15', 28]],
  ['allies', 'gilimi', 'sigmund', 'Союзник', 'Союзник', ['s32', 11], ['s36', 48]],
  ['foes', 'freyr', 'surtr', 'Противник', 'Противник', ['g44', 41], ['s22', 12]],
  ['foes', 'tyr', 'garm', 'Противник', 'Противник', ['g44', 44], ['s22', 11]],
  ['foes', 'vidar', 'fenrir', 'Противник', 'Противник', ['g44', 53], ['s22', 13]],
  ['foes', 'volsung', 'siggeir', 'Противник', 'Противник', ['s27', 23]],
  ['foes', 'lingi', 'sigmund', 'Противник', 'Противник', ['s32', 29]],
  ['foes', 'sigurd', 'fafnir', 'Противник', 'Противник', ['s37', 40], ['s39', 15]],
  ['foes', 'agnar', 'hjalmgunnar', 'Противник', 'Противник', ['s38', 19]],
  ['foes', 'odin', 'fenrir', 'Противник', 'Противник', ['g44', 49], ['s22', 11]],
  ['foes', 'thor', 'jormungandr', 'Противник', 'Противник', ['g32', 94], ['g44', 45], ['s17', 40], ['s22', 11]],
  ['foes', 'loki', 'heimdall', 'Противник', 'Противник', ['g44', 58], ['s22', 11]],
  ['foes', 'thor', 'hrungnir', 'Противник', 'Противник', ['s15', 36]],
  ['objects', 'thor', 'mjolnir', 'Молот', 'Владелец', ['g2', 18], ['g12', 135], ['g47', 73], ['s7', 22], ['s9', 37]],
  ['objects', 'odin', 'gungnir', 'Копьё', 'Владелец', ['g44', 39], ['s9', 37]],
  ['objects', 'fenrir', 'gleipnir', 'Оковы', 'Скован', ['g16', 114], ['s8', 55]],
  ['objects', 'thor', 'megingjord', 'Пояс', 'Владелец', ['g2', 17], ['g47', 66], ['s7', 22]],
  ['objects', 'odin', 'draupnir', 'Кольцо', 'Владелец', ['s9', 37], ['s19', 33]],
  ['objects', 'heimdall', 'gjallarhorn', 'Рог', 'Владелец', ['g11', 20], ['g47', 45], ['s7', 26]],
  ['objects', 'freyr', 'skidbladnir', 'Корабль', 'Владелец', ['g47', 92], ['s9', 37]],
  ['objects', 'freya', 'brisingamen', 'Ожерелье', 'Владелица', ['g47', 21], ['s7', 36]],
  ['places', 'odin', 'valhalla', 'Чертог', 'Хозяин', ['g2', 14], ['g47', 25]],
  ['places', 'heimdall', 'bifrost', 'Охраняет', 'Страж', ['s7', 26], ['g44', 56]],
];
function selectedEdges(id, index, enabled, close = false) {
  const edges = enabled.includes('kin') ? relations(id, false, index).filter(([role]) =>
    role !== 'Побратим' && (!close || /^(Родитель|Ребёнок|Супруги)$|брат|сестра/i.test(role))) : [];
  function add(role, target, refs) {
    if (refs.length && eligible(db[target]) && !edges.some(([, i]) => i === target))
      edges.push([role, target, refs]);
  }
  for (const [layer, a, b, forward, reverse, ...refs] of documented) {
    if (!enabled.includes(layer) || (a !== id && b !== id)) continue;
    add(id === a ? forward : reverse, id === a ? b : a, refs.filter(([c]) => visible(chap[c])));
  }
  if (enabled.includes('events')) {
    for (const e of sharedEvents(id)) {
      const members = new Set(e.versions.flatMap(v => Object.keys(v.roles)));
      members.delete(id);
      for (const other of members) {
        const proof = e.versions.filter(v => v.roles[other]).flatMap(v => v.paragraphs.map(p => [v.chapter,p]));
        add(e.title, other, proof);
      }
    }
  }
  if (enabled.includes('places')) {
    for (const book of ['g', 's'])
      for (const [who, [where, c, p]] of Object.entries(RESIDENTS[book])) {
        if ((id !== who && id !== where) || !visible(chap[c])) continue;
        add(id === who ? 'Живёт или служит в' : 'Житель или страж', id === who ? where : who, [[c, p]]);
      }
  }
  return edges;
}
