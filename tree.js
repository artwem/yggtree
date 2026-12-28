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
function relations(id, all, index = kinship()) {
  const e = db[id];
  if (!e) return [];
  const out = (index.records.get(id) || []).filter(([, i]) => eligible(db[i]));
  function add(k, i) {
    if (i === id || !db[i] || !eligible(db[i]) || out.some(([l, j]) => j === i && l === k)) return;
    out.push([k, i, []]);
  }
  if (all) {
    if (S.safe !== 2)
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
    if (S.safe !== 2) {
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
const groupNames = {
  Супруги: 'Супруги',
  Родитель: 'Родители',
  Ребёнок: 'Дети',
  Пара: 'Партнёры',
  Обитатель: 'Жители',
  Обитательница: 'Жители',
  Житель: 'Жители',
  Место: 'Места',
  Предмет: 'Предметы',
  Народ: 'Народы',
  Событие: 'События',
  Кузнец: 'Кузнецы',
  Владелец: 'Владельцы',
  Владелица: 'Владельцы',
  Создатель: 'Создатели',
  Хозяин: 'Хозяева',
  Сестра: 'Сёстры',
  Брат: 'Братья',
  Противник: 'Противники',
  Враг: 'Враги',
  Всадник: 'Всадники',
  Соперник: 'Соперники',
  Представитель: 'Представители',
  Спутник: 'Спутники',
  Участник: 'Участники',
  Гость: 'Гости',
  Гостья: 'Гости',
  Союзник: 'Союзники',
  Помощник: 'Помощники',
};
function groupLinks(edges, limit = Infinity) {
  const groups = new Map();
  for (const [k, i, proof] of edges) {
    const label = groupNames[k] || k;
    if (!groups.has(label)) groups.set(label, new Map());
    if (!groups.get(label).has(i)) groups.get(label).set(i, proof);
  }
  let html = '',
    count = 0;
  for (const [label, members] of groups) {
    if (count++ >= limit) break;
    const items = Array.from(members.keys()).sort((a, b) => nameOf(db[a]).localeCompare(nameOf(db[b]), 'ru'));
    html +=
      '<section class="relGroup"><h3>' +
      esc(label) +
      (items.length > 1 ? '<span>' + items.length + '</span>' : '') +
      '</h3><div class="chips">' +
      items
        .map((i) => {
          const proof = members.get(i) || [];
          const books = new Set(proof.map((r) => r[0][0]));
          const suffix =
            S.scope === 'all' && books.size === 1 ? ' · ' + (books.has('g') ? 'Гейман' : 'Светланов') : '';
          return suffix ? link(i, nameOf(db[i]) + suffix) : link(i);
        })
        .join('') +
      '</div></section>';
  }
  return { html, more: groups.size > limit };
}
function evidence(id, index = kinship()) {
  const rows = relations(id, false, index).filter(([, i, src]) => src.length);
  if (!rows.length) return '';
  return (
    '<details class="proof"><summary>Источники родства · ' +
    rows.length +
    '</summary>' +
    rows
      .map(
        ([label, i, src]) =>
          '<div class="relation"><b>' +
          esc(label + ' · ' + nameOf(db[i])) +
          '</b><div class="chips">' +
          src
            .map(
              ([c, p]) =>
                '<a class="chip" href="#books/' +
                c +
                '/' +
                p +
                '">' +
                source(chap[c]) +
                ' · ' +
                esc(chap[c].title) +
                ' · § ' +
                p +
                '</a>',
            )
            .join('') +
          '</div></div>',
      )
      .join('') +
    '</details>'
  );
}
function renderTree(root, mode = 'family', id) {
  const people = entities(),
    ids = new Set(people.map((e) => e.id));
  const modes = {
    family: 'Родословная',
    branches: 'По родам',
    graph: 'Общее древо',
    worlds: 'Иггдрасиль',
    path: 'Как связаны',
    time: 'Хронология',
  };
  root.innerHTML =
    '<h1>Древо</h1><div class="chips">' +
    Object.entries(modes)
      .map(
        ([m, t]) =>
          '<a href="#tree/' + m + '" class="chip ' + (mode === m ? 'active' : '') + '">' +
          icon(({family:'people',branches:'tree',graph:'tree',worlds:'compass',path:'link',time:'hourglass'})[m]) + t + '</a>',
      )
      .join('') +
    '</div><div id="view"></div>';
  let v = $('#view');
  if (!ids.size) {
    v.innerHTML = empty('Пока нет доступных записей.');
    return;
  }
  if (mode === 'worlds') {
    const worlds = [
      'asgard',
      'vanaheim',
      'alfheim',
      'jotunheim',
      'midgard',
      'svartalfheim',
      'muspelheim',
      'helheim',
      'niflheim',
    ].filter((i) => ids.has(i));
    const learned = studyStats().learned;
    const discovered = new Set();
    for (const [key, record] of Object.entries(S.study.cards || {}))
      if (record.stage >= 3)
        for (const token of key.split('.')) if (db[token]?.world) discovered.add(db[token].world);
    v.innerHTML =
      '<div class="worldMap">' +
      worlds
        .map(
          (i) =>
            '<a class="' +
            ((id === i ? 'current' : '') + (discovered.has(i) ? ' discovered' : '')) +
            '" href="#tree/worlds/' +
            i +
            '">' +
            art(db[i]) +
            '<span>' +
            esc(nameOf(db[i])) +
            '</span></a>',
        )
        .join('') +
      '</div><p class="muted">Условная схема · Позолота отмечает миры, где освоено хотя бы одно задание о персонаже или месте. Всего освоено <b>' +
      learned +
      '</b></p><progress aria-label="Освоение древа" value="' +
      Math.min(700, learned) +
      '" max="700"></progress>';
    if (worlds.includes(id)) {
      let e = db[id],
        local = worldGroups(id, relations(id, true));
      v.insertAdjacentHTML(
        'beforeend',
        '<section id="worldInfo" class="panel">' +
          heading(esc(nameOf(e)), 'person/' + id, 'Карточка') +
          (S.safe === 2 ? '' : '<p>' + esc(e.desc) + '</p>') +
          local +
          '<div class="worldGroups">' +
          ['g', 's']
            .map((b) => {
              const sections = refs(e).filter(
                (r) =>
                  r.id[0] === b &&
                  chap[r.id] &&
                  inBook(chap[r.id]) &&
                  (S.safe !== 2 || S.read.includes(r.id)),
              );
              return sections.length
                ? '<details class="worldGroup"><summary>В мифах · ' +
                    source(chap[sections[0].id]) +
                    '<span>' +
                    sections.length +
                    '</span></summary><div class="chips">' +
                    sections
                      .map(
                        (r) => '<a class="chip" href="#books/' + r.id + '">' + esc(chap[r.id].title) + '</a>',
                      )
                      .join('') +
                    '</div></details>'
                : '';
            })
            .join('') +
          '</div><a class="btn primary" href="#study/' +
          id +
          '">Тренировка</a></section>',
      );
      requestAnimationFrame(() => $('#worldInfo')?.scrollIntoView({ block: 'start' }));
    }
    return;
  }
  if (mode === 'time') {
    let groups = [
      ['Боги · по порядку глав Геймана', 'g', 0, 50],
      ['Боги · по Светланову', 's', 0, 23],
      ['Вольсунги и Сигурд', 's', 24, 43],
      ['Велунд', 's', 45, 47],
    ];
    v.innerHTML =
      '<p class="muted">Сюжетные линии в порядке рассказа. Порядок глав не всегда совпадает со временем событий.</p>' +
      groups
        .map(([label, book, a, b]) => {
          let list = CHAPTERS.filter(
            (c) =>
              c.book === book &&
              +c.id.slice(1) >= a &&
              +c.id.slice(1) <= b &&
              !['g1', 'g2', 'g47'].includes(c.id) &&
              inBook(c) &&
              (S.safe !== 2 || S.read.includes(c.id)),
          );
          return list.length
            ? '<h2>' +
                label +
                '</h2><ol class="timeline">' +
                list
                  .map(
                    (c) =>
                      '<li>' + visuals.scene(c) + '<a href="#books/' +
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
    return;
  }
  const index = kinship();
  const all = people.filter((e) => index.records.get(e.id)?.some(([, i]) => ids.has(i)));
  const families = all.filter((e) =>
    index.records.get(e.id).some(([k, i]) => ids.has(i) && ['Родитель', 'Ребёнок'].includes(k)),
  );
  const branches = [
    'thor',
    'odin',
    'loki',
    'njord',
    'suttung',
    'volsung',
    'sigurd',
    'gjuki',
    'vadi',
    'hreidmar',
  ].filter((x) => families.some((e) => e.id === x));
  const path = mode === 'path';
  const options = path ? people : all;
  if (!options.length) {
    v.innerHTML = empty('Для выбранных глав пока нет подтверждённых родственных связей.');
    return;
  }
  if (!options.some((x) => x.id === id)) id = branches[0] || families[0]?.id || options[0].id;
  const pick = (key, sel) =>
    '<select aria-label="' +
    (key === 'from' ? 'Выбрать персонажа' : 'С кем связан') +
    '" id="' +
    key +
    '">' +
    options
      .slice()
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b), 'ru'))
      .map(
        (e) =>
          '<option value="' +
          e.id +
          '" ' +
          (sel === e.id ? 'selected' : '') +
          '>' +
          esc(nameOf(e)) +
          ' · ' +
          esc(S.safe === 2 ? e.kind : e.role) +
          '</option>',
      )
      .join('') +
    '</select>';
  if (path) {
    v.innerHTML =
      '<div class="row switches">' +
      pick('from', id) +
      pick('to', ids.has('fenrir') ? 'fenrir' : people.at(-1).id) +
      '</div><label class="row"><input type="checkbox" id="extra" checked>Включить другие связи</label><div id="drawing"></div>';
    function draw() {
      const start = $('#from').value,
        end = $('#to').value,
        more = $('#extra').checked,
        d = $('#drawing');
      let q = [[start, []]],
        seen = new Set([start]);
      for (const [j, steps] of q) {
        if (j === end) {
          d.innerHTML =
            '<section class="panel">' +
            line(db[start]) +
            steps.map(([k, a]) => '<div class="muted">↓ ' + esc(k) + '</div>' + line(db[a])).join('') +
            '</section>';
          return;
        }
        for (const [k, a] of relations(j, more, index))
          if (!seen.has(a)) {
            seen.add(a);
            q.push([a, [...steps, [k, a]]]);
          }
      }
      d.innerHTML = empty('Цепочка не найдена. Попробуйте включить другие связи.');
    }
    v.querySelectorAll('select,input').forEach((x) => (x.onchange = draw));
    draw();
    return;
  }
  const kin = (i, label) =>
    (index.records.get(i) || []).filter(([k, a]) => k === label && ids.has(a)).map((r) => r[1]);
  if (mode === 'graph') {
    // Group trees by their earliest attested parent. Parallel lines can share descendants.
    const roots = families.filter((e) => !kin(e.id, 'Родитель').length && kin(e.id, 'Ребёнок').length);
    const groups = new Map();
    for (const e of roots) {
      const key = kin(e.id, 'Ребёнок').sort().join('/');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(e);
    }
    const forest = [...groups.values()]
      .map((heads) => {
        const e = heads[0],
          lineage = new Set([e.id]);
        for (const i of lineage) for (const child of kin(i, 'Ребёнок')) lineage.add(child);
        const title = heads.map(nameOf).join(' и ');
        return {
          title,
          heads,
          id: e.id,
          size: lineage.size - 1,
          members: new Set([...heads.map((x) => x.id), ...lineage]),
        };
      })
      .sort((a, b) => b.size - a.size);
    v.innerHTML =
      '<label class="find row">' +
      icon('search') +
      '<input id="lineageSearch" type="search" aria-label="Найти род по имени" placeholder="Найти род по имени"></label><p class="muted" id="rootCount"></p><div id="roots"></div><details class="proof"><summary>Все персонажи с родством</summary><div class="chips">' +
      all.map((e) => '<a class="chip" href="#tree/family/' + e.id + '">' + esc(nameOf(e)) + '</a>').join('') +
      '</div></details>';
    function showFamilies() {
      const q = $('#lineageSearch').value.trim(),
        hits = new Set(matches(q).map((e) => e.id));
      const matched = forest.filter((x) => !q || [...x.members].some((i) => hits.has(i)));
      $('#rootCount').textContent =
        'Родов · ' + matched.length + '   /   Раскройте ветвь, чтобы увидеть потомков.';
      $('#roots').innerHTML =
        matched
          .map(
            ({ id, title, size }) =>
              '<details class="panel familyRoot" data-ancestor="' +
              id +
              '"><summary>' +
              art(db[id]) +
              '<span>' +
              esc(title) +
              '<small>Потомков · ' +
              size +
              '</small></span></summary><div class="outline"></div></details>',
          )
          .join('') || empty('Род не найден.');
      for (const detail of v.querySelectorAll('.familyRoot'))
        detail.ontoggle = () => {
          if (!detail.open || detail.querySelector('.outline').childElementCount) return;
          const i = detail.dataset.ancestor,
            pane = detail.querySelector('.outline');
          pane.innerHTML =
            '<div class="chips"><button class="chip active" data-layout="list">По поколениям</button><button class="chip" data-layout="chart">На схеме</button><button class="chip" data-expand>Все поколения</button></div><div class="familyList">' +
            familyOutline(i, kin) +
            '</div><div class="familyChart" hidden></div>';
          const list = pane.querySelector('.familyList'),
            chart = pane.querySelector('.familyChart'),
            expand = pane.querySelector('[data-expand]');
          function unfold(open) {
            list.querySelectorAll('details').forEach((x) => (x.open = open || x === list.firstElementChild));
            expand.textContent = open ? 'Свернуть ветви' : 'Все поколения';
          }
          if (q) unfold(true);
          expand.onclick = () => unfold([...list.querySelectorAll('details')].some((x) => !x.open));
          for (const b of pane.querySelectorAll('[data-layout]'))
            b.onclick = () => {
              list.hidden = expand.hidden = b.dataset.layout === 'chart';
              chart.hidden = !list.hidden;
              for (const x of pane.querySelectorAll('[data-layout]')) x.classList.toggle('active', x === b);
              if (!chart.hidden) drawPedigree(chart, i, index, 'down');
            };
          if (matchMedia('(min-width:800px)').matches && !q)
            pane.querySelector('[data-layout="chart"]').click();
        };
    }
    $('#lineageSearch').oninput = showFamilies;
    showFamilies();
    return;
  }
  const branch = mode === 'branches';
  v.innerHTML =
    (branch
      ? '<div class="chips">' +
        branches
          .map(
            (i) =>
              '<a class="chip ' +
              (i === id ? 'active' : '') +
              '" href="#tree/branches/' +
              i +
              '">' +
              esc(nameOf(db[i])) +
              '</a>',
          )
          .join('') +
        '</div>'
      : '') +
    '<div class="row switches">' +
    pick('from', id) +
    '<a href="#person/' +
    id +
    '" class="btn">Карточка</a></div><div id="pedigree"></div>';
  $('#from').onchange = () => go('tree', mode, $('#from').value);
  drawPedigree($('#pedigree'), id, index, 'both');
  v.insertAdjacentHTML(
    'beforeend',
    heading('Семья · ' + esc(nameOf(db[id])), 'person/' + id + '/links', 'Все связи') +
      groupLinks(relations(id, false, index)).html +
      evidence(id, index),
  );
}

// Grow two ordered trees from a shared centre. Each subtree owns its full horizontal
// span, so siblings stay on one row and a connector never crosses another family.
function drawPedigree(host, id, index, start = 'both') {
  // Keep the SVG connectors and cards in the same coordinate system as text grows.
  const unit = parseFloat(getComputedStyle(document.documentElement).fontSize),
    width = Math.ceil(9.25 * unit),
    height = Math.ceil(7.5 * unit),
    stepX = width + 16,
    stepY = height + 32;
  const get = (i, label) =>
    (index.records.get(i) || []).filter(([k, a]) => k === label && eligible(db[a])).map((r) => r[1]);
  const up = 'Родитель',
    down = 'Ребёнок';
  const names = (i) =>
    nameOf(db[i]) +
    ({ vali: ' (Один)', valiloki: ' (Локи)', skadiman: ' (хозяин Бреди)', skadi: ' (великанша)' }[i] || '');
  const build = (i, dir, ancestors = []) => {
    const children = get(i, dir)
      .filter((a) => !ancestors.includes(a))
      .map((a) => build(a, dir, [...ancestors, i]));
    if (dir === down) children.sort((a, b) => a.other.localeCompare(b.other, 'ru'));
    const other =
      dir === down && ancestors.length
        ? get(i, up)
            .filter((p) => p !== ancestors.at(-1))
            .map(names)
            .join(', ')
        : '';
    return {
      id: i,
      children,
      other,
      span: Math.max(
        1,
        children.reduce((n, x) => n + x.span, 0),
      ),
      depth: children.length ? 1 + Math.max(...children.map((x) => x.depth)) : 0,
    };
  };
  const parents = build(id, up),
    kids = build(id, down);
  const genLabel = (g) =>
    ({
      '-3': 'Прадеды',
      '-2': 'Деды и бабушки',
      '-1': 'Родители',
      0: 'В центре',
      1: 'Дети',
      2: 'Внуки',
      3: 'Правнуки',
    })[g] || (g > 0 ? 'Потомки +' : 'Предки −') + Math.abs(g);
  let mode = start,
    scale = 1;
  const buttons = [
    ['both', 'Родословная'],
    ['up', 'Предки'],
    ['down', 'Потомки'],
  ].filter(([k]) => k === 'both' || (k === 'up' ? parents : kids).depth);
  if (!parents.depth && !kids.depth) {
    host.innerHTML =
      '<p class="muted">В выбранных главах нет прямой линии родителей и детей. Другие родственные связи приведены ниже.</p>';
    return;
  }
  host.innerHTML =
    '<div class="pedigreeTools row spread"><div class="chips">' +
    buttons
      .map(
        ([k, t]) => '<button class="chip" data-dir="' + k + '">' + (k === 'both' ? 'Все' : t) + '</button>',
      )
      .join('') +
    '</div><div class="row zoom"><button aria-label="Уменьшить" data-zoom="minus">−</button><button data-zoom="fit">Целиком</button><button aria-label="Увеличить" data-zoom="plus">+</button></div></div><div tabindex="0" role="region" aria-label="Родословная · ' +
    esc(names(id)) +
    '" class="canvas"></div><small class="treeHint"></small>';
  const wrap = host.querySelector('.canvas'),
    hint = host.querySelector('.treeHint');
  let W, H, cy, cx;
  function draw() {
    const upper = mode === 'down' ? 0 : parents.depth,
      lower = mode === 'up' ? 0 : kids.depth;
    const rows = upper + lower + 1;
    W = Math.max(mode === 'down' ? 1 : parents.span, mode === 'up' ? 1 : kids.span) * stepX + 14;
    H = rows * stepY - 10;
    cx = W / 2;
    cy = upper * stepY + 12 + height / 2;
    const nodes = [],
      paths = [];
    function plot(item, x, gen, dir) {
      let y = cy + gen * stepY;
      if (gen || !nodes.length) {
        const target = gen ? '#tree/family/' + item.id : '#person/' + item.id;
        nodes.push(
          '<a class="node ' +
            (gen ? '' : 'focus') +
            '" data-person="' +
            item.id +
            '" data-generation="' +
            gen +
            '" style="width:' +
            width +
            'px;height:' +
            height +
            'px;left:' +
            (x - width / 2) +
            'px;top:' +
            (y - height / 2) +
            'px" href="' +
            target +
            '">' +
            art(db[item.id]) +
            '<b>' +
            esc(names(item.id)) +
            '</b><small>' +
            esc(item.other ? '+ ' + item.other : genLabel(gen)) +
            '</small></a>',
        );
      }
      let left = x - (item.span * stepX) / 2;
      for (const next of item.children) {
        let u = left + (next.span * stepX) / 2;
        const a = y + (dir * height) / 2,
          b = y + dir * (stepY - height / 2),
          mid = (a + b) / 2;
        paths.push(
          '<path data-parent="' +
            (dir > 0 ? item.id : next.id) +
            '" data-child="' +
            (dir > 0 ? next.id : item.id) +
            '" d="M' +
            x +
            ' ' +
            a +
            ' V' +
            mid +
            ' H' +
            u +
            ' V' +
            b +
            '"/>',
        );
        plot(next, u, gen + dir, dir);
        left += next.span * stepX;
      }
    }
    if (mode !== 'down') plot(parents, cx, 0, -1);
    if (mode !== 'up') plot(kids, cx, 0, 1);
    wrap.innerHTML =
      '<div class="bounds"><div class="diagram" style="width:' +
      W +
      'px;height:' +
      H +
      'px"><svg aria-hidden="true" width="' +
      W +
      '" height="' +
      H +
      '" fill="none" stroke="var(--gold)" stroke-width="1.7" stroke-linejoin="round">' +
      paths.join('') +
      '</svg>' +
      nodes.join('') +
      '</div></div>';
    for (const btn of host.querySelectorAll('[data-dir]')) {
      btn.classList.toggle('active', btn.dataset.dir === mode);
      btn.setAttribute('aria-pressed', String(btn.dataset.dir === mode));
    }
    hint.textContent =
      'Поколений · ' +
      rows +
      '. Нажмите на родственника, чтобы построить его древо.' +
      (nodes.some((n) => n.includes('<small>+ ')) ? ' Знак «+» указывает второго родителя.' : '');
    zoom(1, true);
  }
  function zoom(n, center = false, anchor) {
    const px = anchor?.[0] ?? wrap.clientWidth / 2,
      py = anchor?.[1] ?? wrap.clientHeight / 2;
    const x = center ? cx : (wrap.scrollLeft + px - Math.max(0, (wrap.clientWidth - W * scale) / 2)) / scale;
    const y = center ? cy : (wrap.scrollTop + py) / scale;
    scale = Math.max(0.035, Math.min(2, n));
    wrap.querySelector('.diagram').style.transform = 'scale(' + scale + ')';
    wrap.querySelector('.bounds').style.cssText = 'width:' + W * scale + 'px;height:' + H * scale + 'px';
    wrap.scrollLeft = x * scale - (center ? wrap.clientWidth / 2 : px);
    wrap.scrollTop = y * scale - (center ? wrap.clientHeight / 2 : py);
    host.querySelector('[data-zoom=fit]').textContent = scale < 1 ? '100%' : 'Целиком';
  }
  for (const btn of host.querySelectorAll('[data-dir]'))
    btn.onclick = () => {
      mode = btn.dataset.dir;
      draw();
    };
  host.querySelector('[data-zoom=minus]').onclick = () => zoom(scale / 1.22);
  host.querySelector('[data-zoom=plus]').onclick = () => zoom(scale * 1.22);
  host.querySelector('[data-zoom=fit]').onclick = () =>
    zoom(scale < 1 ? 1 : Math.min(1, wrap.clientWidth / W, wrap.clientHeight / H), true);
  let startDistance = 0,
    base = 1;
  const dist = (e) =>
    Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
  wrap.ontouchstart = (e) => {
    if (e.touches.length === 2) {
      startDistance = dist(e);
      base = scale;
    }
  };
  wrap.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length === 2 && startDistance) {
        e.preventDefault();
        const bounds = wrap.getBoundingClientRect();
        zoom((base * dist(e)) / startDistance, false, [
          (e.touches[0].clientX + e.touches[1].clientX) / 2 - bounds.left,
          (e.touches[0].clientY + e.touches[1].clientY) / 2 - bounds.top,
        ]);
      }
    },
    { passive: false },
  );
  draw();
}

// A world is a browsing category, not a claim that every figure lived there.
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
    resident = kinship().residents.get(id);
  for (const [, i] of edges) {
    if (seen.has(i)) continue;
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
            .map((i) => link(i, nameOf(db[i]) + (resident?.has(i) ? ' •' : '')))
            .join('') +
          '</div></details>',
      )
      .join('') +
    (resident && [...seen].some((i) => resident.has(i))
      ? '<small>• В книге указано место жительства, поселения или постоянной службы.</small>'
      : '') +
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
function familyOutline(i, kin, level = 0, path = []) {
  const children = kin(i, 'Ребёнок').filter((j) => !path.includes(j));
  const coParent = level
    ? kin(i, 'Родитель')
        .filter((j) => j !== path.at(-1))
        .map((j) => nameOf(db[j]))
        .join(' и ')
    : '';
  const label = esc(nameOf(db[i])) + (i === 'valiloki' ? ' · сын Локи' : i === 'vali' ? ' · сын Одина' : '');
  const body =
    '<span class="member">' +
    art(db[i]) +
    '<span><b>' +
    label +
    '</b><small>' +
    (coParent ? 'Второй родитель · ' + esc(coParent) : 'Поколение ' + (level + 1)) +
    '</small></span></span>';
  const target =
    '<a class="openMember" aria-label="Родословная · ' +
    label +
    '" href="#tree/family/' +
    i +
    '">' +
    icon('tree') +
    '</a>';
  if (!children.length)
    return '<div class="familyLine"><a href="#person/' + i + '">' + body + '</a>' + target + '</div>';
  return (
    '<details class="familyFold" ' +
    (!level ? 'open' : '') +
    '><summary>' +
    body +
    '<small>Дети · ' +
    children.length +
    '</small></summary><div class="familyActions">' +
    link(i, 'Карточка') +
    '<a class="chip" href="#tree/family/' +
    i +
    '">Схема рода</a></div><div class="familyKids">' +
    children.map((c) => familyOutline(c, kin, level + 1, [...path, i])).join('') +
    '</div></details>'
  );
}
