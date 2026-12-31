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
    close: 'Ближайшая семья',
    branches: 'По родам',
    graph: 'Общее древо',
    great: 'Великое древо',
    worlds: 'Иггдрасиль',
    path: 'Как связаны',
  };
  root.innerHTML =
    '<h1>Древо</h1><div class="chips">' +
    Object.entries(modes)
      .map(
        ([m, t]) =>
          '<a href="#tree/' + m + '" draggable="false" class="chip ' + (mode === m ? 'active' : '') + '">' +
          icon(({family:'people',close:'people',branches:'tree',graph:'tree',great:'tree',worlds:'compass',path:'link'})[m]) + t + '</a>',
      )
      .join('') +
    '</div><div id="view"></div>';
  enableTabTaps(root.querySelector('.chips'));
  let v = $('#view');
  if (mode === 'great') return greatTree(v, id);
  if (!ids.size) {
    v.innerHTML = empty('Пока нет доступных записей.');
    return;
  }
  if (mode === 'worlds') {
    const worlds = Object.keys(worldPoints).filter(i => ids.has(i) && plateAllowed(db[i]));
    v.innerHTML = worldPlate(worlds, id);
    if (worlds.includes(id)) {
      recordVisit('tree/worlds/' + id);
      let e = db[id],
        local = worldGroups(id, relations(id, true));
      v.insertAdjacentHTML(
        'beforeend',
        '<section id="worldInfo" class="panel">' +
          heading(esc(nameOf(e)), 'person/' + id, 'Карточка') +
          (S.safe === 2 ? '' : '<p>' + esc(e.desc) + '</p>') +
          atlasCard(e) + local +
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
      if (history.state?.scroll == null) requestAnimationFrame(() => {
        const panel = $('#worldInfo');
        if (!panel) return;
        panel.tabIndex = -1;
        panel.focus({preventScroll:true});
        panel.scrollIntoView({block:'start'});
      });
    }
    return;
  }
  const close = mode === 'close';
  const index = kinship(S.safe === 2 || ((close || mode === 'path') && S.safe === 1));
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
  const options = path || close ? people : all;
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
  if (path || close) {
    const saved = treeState()?.path;
    const active = saved?.active || ['kin'];
    v.innerHTML = '<div class="row switches">' + pick('from', saved?.start || id) +
      (path ? pick('to', saved?.end || (ids.has('fenrir') ? 'fenrir' : people.at(-1).id)) : '') +
      '</div>' + layerControls(active) + '<div id="drawing"></div>';
    function draw(event) {
      const start = $('#from').value, end = $('#to')?.value;
      const enabled = [...v.querySelectorAll('input:checked')].map(x => x.value);
      if (close && event?.target.id === 'from') {
        nextLayers = enabled;
        go('tree', 'close', start);
        return;
      }
      if (event) saveTree({ path: { start, end, active: enabled }, lastView: null, focus: null });
      const d = $('#drawing');
      if (path) {
        d.innerHTML = connection(start, end, index, enabled) +
          (start === end ? '' : enabled.includes('kin') ? comparison(start, end, index) :
            enabled.includes('events') ? commonScenes(start, end) : '');
        return;
      }
      const edges = selectedEdges(start, index, enabled, true);
      d.innerHTML = '<div id="nearby"></div>' + (edges.length ?
        '<p class="muted"><span class="kinKey">━ Родство · ═ Супруги</span> · ┄ Альтернативная связь · <span class="layerKey">━ Другие связи</span>. Выберите портрет, чтобы сменить центр.</p>' +
        groupLinks(edges).html : empty('Нет подтверждённых связей для выбранных фильтров.'));
      if (edges.length) drawPedigree($('#nearby'), start, index, 'both', edges);
    }
    v.querySelectorAll('select,input').forEach(x => x.onchange = draw);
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
    const saved = treeState()?.forest;
    if (saved) $('#lineageSearch').value = saved.query;
    function showFamilies(restore) {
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
      for (const detail of v.querySelectorAll('.familyRoot')) {
        const previous = restore?.roots?.[detail.dataset.ancestor];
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
          if (previous) {
            list.querySelectorAll('details').forEach((x, n) => (x.open = previous.folds.includes(n)));
            if (!list.querySelector('details:not([open])')) expand.textContent = 'Свернуть ветви';
          } else if (q) unfold(true);
          expand.onclick = () => unfold([...list.querySelectorAll('details')].some((x) => !x.open));
          for (const b of pane.querySelectorAll('[data-layout]'))
            b.onclick = () => {
              list.hidden = expand.hidden = b.dataset.layout === 'chart';
              chart.hidden = !list.hidden;
              for (const x of pane.querySelectorAll('[data-layout]')) x.classList.toggle('active', x === b);
              if (!chart.hidden && !chart.childElementCount) drawPedigree(chart, i, index, 'down');
            };
          if (previous ? previous.chart : matchMedia('(min-width:800px)').matches && !q)
            pane.querySelector('[data-layout="chart"]').click();
        };
        if (previous) {
          detail.open = true;
          detail.ontoggle();
        }
      }
    }
    $('#lineageSearch').oninput = () => showFamilies();
    showFamilies(saved);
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
function drawPedigree(host, id, index, start = 'both', nearby) {
  // Keep the SVG connectors and cards in the same coordinate system as text grows.
  const unit = parseFloat(getComputedStyle(document.documentElement).fontSize),
    width = Math.ceil(9.25 * unit),
    height = Math.ceil(11.25 * unit),
    stepX = width + 16,
    stepY = height + 32;
  const get = (i, label) =>
    (index.records.get(i) || []).filter(([k, a]) => k === label && eligible(db[a])).map((r) => r[1]);
  const up = 'Родитель',
    down = 'Ребёнок';
  const names = (i) =>
    nameOf(db[i]) +
    (S.safe === 2 ? '' : { vali: ' (Один)', valiloki: ' (Локи)', skadiman: ' (хозяин Бреди)', skadi: ' (великанша)' }[i] || '');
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
  const spouses = nearby?.filter(([role]) => role === 'Супруги') || [];
  function fan(above) {
    const children = nearby.filter(([k]) => k !== 'Супруги' && (k === up || /брат|сестра/i.test(k)) === above)
      .map(([role, id]) => ({ id, role, children: [], span: 1 }));
    return { id, children, span: Math.max(1, children.length), depth: Number(!!children.length) };
  }
  const parents = nearby ? fan(true) : build(id, up),
    kids = nearby ? fan(false) : build(id, down);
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
  const saved = treeState();
  const buttons = nearby ? [] : [
    ['both', 'Родословная'],
    ['up', 'Предки'],
    ['down', 'Потомки'],
  ].filter(([k]) => k === 'both' || (k === 'up' ? parents : kids).depth);
  let mode = saved?.directions?.[id] || start;
  if (!buttons.some(([key]) => key === mode)) mode = 'both';
  if (!parents.depth && !kids.depth && !spouses.length) {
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
    '</div><button class="chip openTree">На весь экран</button></div>' +
    '<div role="region" aria-label="Родословная · ' + esc(names(id)) +
    '" class="canvas"></div><small class="treeHint"></small>';
  const wrap = host.querySelector('.canvas'),
    open = host.querySelector('.openTree'),
    hint = host.querySelector('.treeHint');
  let W, H, cy, cx, scale;
  function draw() {
    const upper = mode === 'down' ? 0 : parents.depth,
      lower = mode === 'up' ? 0 : kids.depth;
    const rows = upper + lower + 1;
    W = Math.max(spouses.length ? 3 : 1, mode === 'down' ? 1 : parents.span, mode === 'up' ? 1 : kids.span) * stepX + 14;
    H = rows * stepY - 10;
    cx = W / 2;
    cy = upper * stepY + 12 + height / 2;
    const nodes = [],
      paths = [];
    function plot(item, x, gen, dir) {
      let y = cy + gen * stepY;
      if (gen || item.role || !nodes.length) {
        const target = gen || item.role ? (nearby ? '#tree/close/' : '#tree/family/') + item.id : '#person/' + item.id;
        nodes.push(
          '<a aria-label="' + esc(names(item.id) + ' · ' + (item.role || genLabel(gen))) + '" class="node ' +
            (gen || item.role ? (Math.abs(gen) > 1 ? 'distant' : 'direct') : 'focus') +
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
            esc(S.safe === 2 ? db[item.id].kind : db[item.id].role) +
            '<br>' +
            esc((item.role || genLabel(gen)) + (item.other ? ' · + ' + item.other : '')) +
            '</small></a>',
        );
      }
      let left = x - (item.span * stepX) / 2;
      for (const next of item.children) {
        let u = left + (next.span * stepX) / 2;
        const a = y + (dir * height) / 2,
          b = y + dir * (stepY - height / 2),
          mid = (a + b) / 2;
        if (nearby) {
          const label = esc(names(item.id) + ' · ' + next.role + ' · ' + names(next.id));
          const style = next.role === 'Альтернативная связь' ? 'stroke-dasharray="6 5"' :
            /родитель|ребёнок|брат|сестра/i.test(next.role) ? '' : 'stroke="var(--accent)"';
          paths.push(`<path ${style} data-role="${esc(next.role)}" d="M${x} ${a} L${u} ${b}"><title>${label}</title></path>`);
        } else paths.push(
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
    spouses.forEach(([role, partner], i) => {
      const side = i ? 1 : -1;
      plot({ id: partner, role, span: 1, children: [] }, cx + side * stepX, 0, 0);
      for (const dy of [-3, 3])
        paths.push(`<path data-role="Супруги" d="M${cx + side * width / 2} ${cy + dy} h${side * 16}"/>`);
    });
    wrap.innerHTML =
      '<div class="diagram" style="width:' +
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
      '</div>';
    for (const btn of host.querySelectorAll('[data-dir]')) {
      btn.classList.toggle('active', btn.dataset.dir === mode);
      btn.setAttribute('aria-pressed', String(btn.dataset.dir === mode));
    }
    hint.textContent =
      names(id) + (nearby ? ' · Ближайшие связи' : ' · Поколений · ' + rows) +
      '. Коснитесь мелкого портрета, чтобы приблизить его. Выберите родственника, чтобы увидеть его древо.' +
      (nodes.some((n) => n.includes(' · + ')) ? ' Знак «+» указывает второго родителя.' : '');
    fit();
  }
  function fit() {
    if (!wrap.clientWidth) return;
    const limit = parseFloat(getComputedStyle(wrap).maxHeight);
    scale = Math.min(1, wrap.clientWidth / W, (limit || Infinity) / H);
    wrap.style.height = H * scale + 'px';
    const diagram = wrap.firstElementChild;
    diagram.style.transform = 'translateX(' + (wrap.clientWidth - W * scale) / 2 + 'px) scale(' + scale + ')';
    treeDetail(diagram, scale, unit);
  }
  function explore(point, view, resume) {
    showTree(wrap.firstElementChild, open, { id, W, H, cx, cy, unit, title: names(id) }, point, view, resume);
  }
  for (const btn of host.querySelectorAll('[data-dir]'))
    btn.onclick = () => {
      mode = btn.dataset.dir;
      saveTree({ lastView: null, directions: { ...treeState()?.directions, [id]: mode } });
      draw();
    };
  open.onclick = () => {
    const last = treeState()?.lastView;
    explore(null, last?.id === id ? last : null, true);
  };
  wrap.onclick = e => {
    const node = e.target.closest('.node');
    if (node && (!e.detail || scale * unit >= 12)) {
      saveTree({ focus: { id, index: [...wrap.querySelectorAll('.node')].indexOf(node) } });
      return;
    }
    e.preventDefault();
    explore(node && [node.offsetLeft + width / 2, node.offsetTop + height / 2]);
  };
  draw();
  wrap.addEventListener('refit', fit);
  new ResizeObserver(fit).observe(wrap);
  document.fonts.ready.then(fit);
  if (saved?.view?.id === id) explore(null, saved.view);
  else if (saved?.focus?.id === id)
    wrap.querySelectorAll('.node')[saved.focus.index]?.focus({ preventScroll: true });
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
/* Only navigation state belongs here. Rebuild all people and edges from the current filters. */
function treeFilter() {
  return JSON.stringify([S.scope, S.safe, S.safe ? S.read : []]);
}
function treeState() {
  const tree = history.state?.tree;
  return tree?.filter === treeFilter() ? tree : null;
}
function saveTree(patch) {
  const tree = { ...treeState(), filter: treeFilter(), ...patch };
  history.replaceState({ ...history.state, scroll: scrollY, tree }, '');
}
function saveForest() {
  if (!$('#lineageSearch')) return;
  const roots = {};
  for (const el of document.querySelectorAll('.familyRoot[open]')) {
    const folds = [...el.querySelectorAll('.familyFold')].flatMap((x, i) => x.open ? [i] : []);
    roots[el.dataset.ancestor] = { folds, chart: !el.querySelector('.familyChart')?.hidden };
  }
  saveTree({ forest: { query: $('#lineageSearch').value, roots } });
}

function treeDetail(diagram, scale, unit) {
  diagram.classList.toggle('portraitsOnly', scale * unit < 12);
  diagram.classList.toggle('hideRoles', scale * unit < 15);
  diagram.querySelector('svg').style.strokeWidth = Math.max(1.7, 1 / scale);
}

// x and y are the centre of the viewport in unscaled diagram coordinates.
function showTree(source, opener, { id, W, H, cx, cy, unit, title }, point, saved, resume) {
  const dialog = document.createElement('dialog');
  dialog.className = 'treeViewer';
  dialog.setAttribute('aria-label', 'Родословная · ' + title);
  dialog.innerHTML =
    '<div class="row spread"><strong></strong><button class="chip" autofocus>Закрыть</button></div>' +
    '<div class="treeStage" tabindex="0"></div>' +
    '<div class="treeBar"><button data-zoom="minus" aria-label="Уменьшить">−</button>' +
    '<button data-zoom="fit">Целиком</button><button data-zoom="actual">100%</button>' +
    '<button data-zoom="plus" aria-label="Увеличить">+</button><output></output></div>';
  const stage = dialog.querySelector('.treeStage'),
    diagram = source.cloneNode(true),
    close = dialog.querySelector('button'),
    output = dialog.querySelector('output');
  dialog.querySelector('strong').textContent = title;
  stage.append(diagram);
  const map = diagram.querySelector('svg').cloneNode(true);
  map.setAttribute('class', 'treeMini');
  map.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  map.removeAttribute('style');
  map.setAttribute('stroke-width', '12');
  for (const node of source.querySelectorAll('.node')) {
    const rect = document.createElementNS(map.namespaceURI, 'rect');
    rect.setAttribute('x', node.offsetLeft);
    rect.setAttribute('y', node.offsetTop);
    rect.setAttribute('width', node.offsetWidth);
    rect.setAttribute('height', node.offsetHeight);
    rect.setAttribute('fill', node.matches('.focus') ? 'var(--accent)' : 'var(--gold)');
    map.append(rect);
  }
  const frame = document.createElementNS(map.namespaceURI, 'rect');
  frame.setAttribute('vector-effect', 'non-scaling-stroke');
  frame.setAttribute('stroke', 'var(--ink)');
  frame.setAttribute('stroke-width', '2');
  map.append(frame);
  close.before(map);

  let x = saved?.x ?? point?.[0] ?? W / 2,
    y = saved?.y ?? point?.[1] ?? H / 2,
    scale = saved?.scale ?? 1,
    fitted = saved?.fitted ?? !point;
  const snapshot = () => ({ id, x, y, scale, fitted });
  if (!saved || resume) {
    saveForest();
    saveTree({ focus: null });
    history.pushState({ ...history.state, tree: { ...treeState(), view: snapshot() } }, '');
  }
  document.body.append(dialog);
  dialog.showModal();
  const fit = () => Math.min(1, stage.clientWidth / W, stage.clientHeight / H);
  function paintView(animate = false) {
    if (fitted) scale = fit();
    const w = stage.clientWidth / scale, h = stage.clientHeight / scale;
    const clamp = (v, size, span) => span >= size ? size / 2 : Math.max(span / 2, Math.min(size - span / 2, v));
    x = clamp(x, W, w);
    y = clamp(y, H, h);
    diagram.classList.toggle('moving', animate);
    diagram.style.transform = 'translate(' + (w / 2 - x) * scale + 'px,' + (h / 2 - y) * scale + 'px) scale(' + scale + ')';
    treeDetail(diagram, scale, unit);
    output.value = Math.round(scale * 100) + '%';
    for (const btn of dialog.querySelectorAll('[data-zoom=fit], [data-zoom=actual]'))
      btn.setAttribute('aria-pressed', String(btn.dataset.zoom === 'fit' ? fitted : !fitted && scale === 1));
    map.style.display = W <= w + .01 && H <= h + .01 ? 'none' : '';
    frame.setAttribute('x', Math.max(0, x - w / 2));
    frame.setAttribute('y', Math.max(0, y - h / 2));
    frame.setAttribute('width', Math.min(W, w));
    frame.setAttribute('height', Math.min(H, h));
  }
  let followHero = false;
  function change(action) {
    // At low zoom the viewport may still span a whole axis, clamping the
    // requested centre. Keep following the hero until the user pans away.
    if (action === 'actual' || fitted || followHero) {
      x = cx;
      y = cy;
      followHero = true;
    }
    fitted = action === 'fit';
    scale = action === 'actual' ? 1 : Math.max(fit(), Math.min(3, scale * (action === 'plus' ? 1.3 : 1 / 1.3)));
    paintView(true);
  }
  for (const btn of dialog.querySelectorAll('[data-zoom]')) btn.onclick = () => change(btn.dataset.zoom);
  dialog.onkeydown = e => {
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '-') change(e.key === '+' ? 'plus' : 'minus');
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    followHero = false;
    x += ({ ArrowLeft: -64, ArrowRight: 64 }[e.key] || 0) / scale;
    y += ({ ArrowUp: -64, ArrowDown: 64 }[e.key] || 0) / scale;
    paintView(true);
  };
  stage.onfocusin = e => {
    const node = e.target.closest('.node');
    if (!node || !node.matches(':focus-visible')) return;
    followHero = false;
    x = node.offsetLeft + node.offsetWidth / 2;
    y = node.offsetTop + node.offsetHeight / 2;
    if (scale * unit < 12) { scale = 1; fitted = false; }
    paintView(true);
  };

  const pointers = new Map();
  let dragged = false, start;
  function gesture() {
    const [a, b = a] = pointers.values(), r = stage.getBoundingClientRect();
    return {
      dx: (a.clientX + b.clientX - r.left - r.right) / 2,
      dy: (a.clientY + b.clientY - r.top - r.bottom) / 2,
      distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY),
      x, y, scale,
    };
  }
  stage.ondragstart = () => false;
  stage.onpointerdown = e => {
    if (e.button || pointers.size >= 2) return;
    pointers.set(e.pointerId, e);
    (e.target.closest('.node') || stage).setPointerCapture(e.pointerId);
    dragged = pointers.size > 1;
    start = gesture();
  };
  stage.onpointermove = e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, e);
    const now = gesture();
    if (!dragged && Math.hypot(now.dx - start.dx, now.dy - start.dy) < 5) return;
    dragged = true;
    followHero = false;
    if (start.distance) {
      fitted = false;
      scale = Math.max(fit(), Math.min(3, start.scale * now.distance / start.distance));
    }
    x = start.x + start.dx / start.scale - now.dx / scale;
    y = start.y + start.dy / start.scale - now.dy / scale;
    paintView();
  };
  stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = e => {
    if (pointers.delete(e.pointerId) && pointers.size) start = gesture();
  };
  stage.onclick = e => {
    const node = e.target.closest('.node');
    if (dragged && e.detail) return e.preventDefault();
    if (!node) return;
    if (scale * unit < 12 && e.detail) {
      e.preventDefault();
      followHero = false;
      x = node.offsetLeft + node.offsetWidth / 2;
      y = node.offsetTop + node.offsetHeight / 2;
      fitted = false;
      scale = 1;
      paintView(true);
    } else saveTree({ view: snapshot() });
  };
  const observer = new ResizeObserver(() => paintView());
  observer.observe(stage);
  paintView();
  close.onclick = () => history.back();
  dialog.oncancel = e => { e.preventDefault(); history.back(); };
  dialog.snapshot = snapshot;
  dialog.dismiss = () => {
    dialog.close();
    observer.disconnect();
    dialog.remove();
    if (opener.isConnected) opener.focus({ preventScroll: true });
  };
}

// Optional layers use explicit roles. A shared chapter never creates an edge.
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
function layerControls(active) {
  return '<fieldset class="layers chips"><legend>Показывать связи</legend>' +
    Object.entries(layers).map(([key, label]) =>
      `<label class="row"><input type="checkbox" value="${key}" ${active.includes(key) ? 'checked' : ''}>${label}</label>`
    ).join('') + '</fieldset>';
}
function commonScenes(a, b) {
  const links = sharedEvents(a,b).map(e => '<p>' + eventAnchor(e) + '</p>').join('');
  return links ? '<section><h3>Общие события</h3>' + links + '</section>' : '';
}
function comparison(a, b, index) {
  const kin = id => new Map(selectedEdges(id, index, ['kin']).map(([role, i]) => [i, role]));
  const left = kin(a), right = kin(b);
  const group = (title, items) => '<section><h3>' + esc(title) + '</h3><div class="chips">' +
    (items.map(i => link(i, nameOf(db[i]) + ' · ' + [left.get(i), right.get(i)].filter(Boolean).join(' / '))).join('') ||
      '<small>Нет подтверждений</small>') + '</div></section>';
  return '<div class="comparison panel"><h2>Сравнение родства</h2><p>По открытым источникам · ' +
    esc(nameOf(db[a]) + ' / ' + nameOf(db[b])) + '</p>' +
    commonScenes(a,b) +
    group('Общие родственники', [...left.keys()].filter(i => right.has(i))) +
    group('Только у героя · ' + nameOf(db[a]), [...left.keys()].filter(i => !right.has(i) && i !== b)) +
    group('Только у героя · ' + nameOf(db[b]), [...right.keys()].filter(i => !left.has(i) && i !== a)) +
    '</div>';
}
function connection(a, b, index, active) {
  if (a === b) return empty('Выберите две разные записи.');
  const queue = [[a, []]], seen = new Set([a]);
  for (const [id, steps] of queue) {
    if (id === b) return '<section class="panel">' + line(db[a]) +
      steps.map(([role, target, proof]) => '<div class="step"><b>↓ ' + esc(role) +
        '</b><small>' + proof.map(citation).join('<br>') + '</small></div>' + line(db[target])).join('') + '</section>';
    for (const edge of selectedEdges(id, index, active)) {
      if (seen.has(edge[1])) continue;
      seen.add(edge[1]);
      queue.push([edge[1], [...steps, edge]]);
    }
  }
  return empty('Подтверждённая цепочка не найдена. Проверьте выбранные связи.');
}
