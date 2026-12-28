'use strict';
function relations(id, all) {
  const e = db[id],
    out = [],
    valid = (i) => db[i] && eligible(db[i]);
  if (!e) return [];
  function add(k, i) {
    if (!valid(i) || i === id || out.some(([l, j]) => j === i && l === k)) return;
    if (S.safe === 2) {
      const has = refs(e).some(
        (r) => S.read.includes(r.id) && inBook(chap[r.id]) && refs(db[i]).some((x) => x.id === r.id),
      );
      if (!has || !['Родитель', 'Ребёнок', 'Пара', 'Мир'].includes(k)) return;
    }
    out.push([k, i]);
  }
  (e.parents || []).forEach((i) => add('Родитель', i));
  DATA.filter((x) => x.parents?.includes(id)).forEach((x) => add('Ребёнок', x.id));
  (e.partners || []).forEach((i) => add('Пара', i));
  DATA.filter((x) => x.partners?.includes(id)).forEach((x) => add('Пара', x.id));
  if (all) {
    (e.links || []).forEach(([k, i]) => {
      if (k === 'Родич' && [id, i].includes('tyr') && [id, i].includes('hymir')) {
        k =
          id === 'tyr'
            ? { g: 'Отчим', s: 'Дядя', all: 'Отчим у Геймана, дядя у Светланова' }[S.scope]
            : { g: 'Пасынок', s: 'Племянник', all: 'Пасынок у Геймана, племянник у Светланова' }[S.scope];
      }
      add(k, i);
    });
    if (e.world) add('Мир', e.world);
    for (let x of DATA) {
      if (x.world === id)
        add(x.kind === 'Места' ? 'Место' : x.kind === 'Предметы' ? 'Предмет' : 'Обитатель', x.id);
      if (!out.some(([, i]) => i === x.id))
        for (let [k, i] of x.links || []) if (i === id) add('← ' + k, x.id);
    }
  }
  return out;
}
function renderTree(root, mode = 'worlds', id) {
  const people = entities(),
    ids = new Set(people.map((e) => e.id));
  const modes = {
    worlds: 'Иггдрасиль',
    family: 'Семья',
    branches: 'Ветви',
    graph: 'Общее древо',
    path: 'Как связаны',
    time: 'Хронология',
  };
  root.innerHTML =
    '<h1>Древо</h1><div class="chips">' +
    Object.entries(modes)
      .map(
        ([m, t]) =>
          '<a href="#tree/' + m + '" class="chip ' + (mode === m ? 'active' : '') + '">' + t + '</a>',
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
        local = people.filter((x) => x.world === id && x.id !== id);
      v.insertAdjacentHTML(
        'beforeend',
        '<section id="worldInfo" class="panel">' +
          heading(esc(nameOf(e)), 'person/' + id, 'Карточка') +
          (S.safe === 2 ? '' : '<p>' + esc(e.desc) + '</p>') +
          '<div class="chips">' +
          local.map((x) => link(x.id)).join('') +
          '</div><h3>В мифах</h3><div class="chips">' +
          refs(e)
            .filter((r) => chap[r.id] && inBook(chap[r.id]) && (S.safe !== 2 || S.read.includes(r.id)))
            .map((r) => '<a class="chip" href="#books/' + r.id + '">' + esc(chap[r.id].title) + '</a>')
            .join('') +
          '</div><a class="btn primary" href="#study/' +
          id +
          '">Тренировка</a></section>',
      );
      requestAnimationFrame(() => $('#worldInfo')?.scrollIntoView({ block: 'nearest' }));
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
                      '<li><a href="#books/' +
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
  const branches = [
    'odin',
    'loki',
    'njord',
    'ymir',
    'suttung',
    'volsung',
    'sigmund',
    'gunnar',
    'volund',
    'hreidmar',
  ].filter((x) => ids.has(x));
  const pick = (key, sel, arr = people) =>
    '<select aria-label="' +
    (key === 'from' ? 'Начало' : 'Конец') +
    '" id="' +
    key +
    '">' +
    arr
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
          esc(e.role && S.safe !== 2 ? e.role : e.kind) +
          '</option>',
      )
      .join('') +
    '</select>';
  if (!ids.has(id)) id = branches[0] || people[0].id;
  v.innerHTML =
    (mode === 'branches'
      ? '<div class="chips">' +
        branches
          .map(
            (i) =>
              '<a href="#tree/branches/' +
              i +
              '" class="chip ' +
              (i === id ? 'active' : '') +
              '">' +
              esc(nameOf(db[i])) +
              '</a>',
          )
          .join('') +
        '</div>'
      : '') +
    '<div class="row switches">' +
    pick('from', id) +
    (mode === 'path' ? pick('to', ids.has('fenrir') ? 'fenrir' : people.at(-1).id) : '') +
    '</div><label class="row"><input type="checkbox" id="extra" ' +
    (mode === 'path' ? 'checked' : '') +
    '>Включить другие связи</label><div id="drawing"></div>';
  const draw = () => {
    let i = $('#from').value,
      more = $('#extra').checked,
      d = $('#drawing'),
      cache = new Map();
    function edges(j) {
      if (!cache.has(j)) cache.set(j, relations(j, more));
      return cache.get(j);
    }
    if (mode === 'path') {
      let end = $('#to').value,
        q = [[i, []]],
        seen = new Set([i]);
      for (let [j, steps] of q) {
        if (j === end) {
          d.innerHTML =
            '<section class="panel">' +
            line(db[i]) +
            steps.map(([k, a]) => '<div class="muted">↓ ' + esc(k) + '</div>' + line(db[a])).join('') +
            '</section>';
          return;
        }
        for (let [k, a] of edges(j))
          if (!seen.has(a)) {
            seen.add(a);
            q.push([a, [...steps, [k, a]]]);
          }
      }
      d.innerHTML = empty('Цепочка не найдена. Попробуйте включить другие связи.');
      return;
    }
    const family = mode === 'family',
      full = mode === 'graph';
    let nodes = [],
      lines = [],
      placed = new Map(),
      W = 0,
      H = 0;
    function box(j, x, y, label = '') {
      const e = db[j];
      placed.set(j, [x, y]);
      W = Math.max(W, x + 180);
      H = Math.max(H, y + 100);
      nodes.push(
        '<a class="node ' +
          (j === i ? 'focus' : '') +
          '" style="left:' +
          x +
          'px;top:' +
          y +
          'px" href="#person/' +
          j +
          '"><b>' +
          esc(nameOf(e)) +
          '</b><small>' +
          esc(label || e.kind) +
          '</small></a>',
      );
    }
    function connect(a, b, label) {
      let [x, y] = placed.get(a),
        [u, w] = placed.get(b);
      let parent = label === 'Родитель' || label === 'Ребёнок';
      let ax = x + 82,
        bx = u + 82,
        ay = y + 36,
        by = w + 36,
        mid = (ay + by) / 2;
      lines.push(
        '<path d="M' +
          ax +
          ' ' +
          ay +
          ' C' +
          ax +
          ' ' +
          mid +
          ' ' +
          bx +
          ' ' +
          mid +
          ' ' +
          bx +
          ' ' +
          by +
          '" ' +
          (!parent ? 'stroke-dasharray="6 4"' : '') +
          '/>',
      );
    }
    if (family) {
      let rel = edges(i),
        p = rel.filter(([k]) => k === 'Родитель'),
        kids = rel.filter(([k]) => k === 'Ребёнок'),
        rest = rel.filter(([k]) => !['Ребёнок', 'Родитель'].includes(k));
      let half = Math.max(2, p.length, kids.length, Math.min(5, rest.length)) * 90;
      box(i, half - 82, 145, 'В центре');
      function row(a, y) {
        a.forEach(([k, j], n) => {
          box(j, half - a.length * 90 + n * 180 + 8, y, k);
          connect(i, j, k);
        });
      }
      row(p, 12);
      row(kids, 278);
      for (let n = 0; n < rest.length; n += 5)
        row(rest.slice(n, n + 5), kids.length ? 413 + n * 22 : 278 + n * 22);
    } else {
      let seen = new Set(),
        y = 12;
      for (let start of full ? [i, ...ids] : [i]) {
        if (seen.has(start)) continue;
        let rows = new Map(),
          queue = [[start, 0, 0]];
        seen.add(start);
        for (let [j, h, depth] of queue) {
          if (!rows.has(h)) rows.set(h, []);
          rows.get(h).push(j);
          if (!full && depth >= 3) continue;
          for (let [k, a] of edges(j)) {
            if (seen.has(a)) continue;
            seen.add(a);
            queue.push([a, h + (k === 'Родитель' ? -1 : k === 'Пара' ? 0 : 1), depth + 1]);
          }
        }
        let cols = Math.min(10, Math.max(...Array.from(rows.values(), (r) => r.length)));
        for (let h of [...rows.keys()].sort((a, b) => a - b)) {
          let row = rows.get(h);
          for (let n = 0; n < row.length; n += cols) {
            let sub = row.slice(n, n + cols);
            sub.forEach((j, x) => box(j, 8 + (x + (cols - sub.length) / 2) * 180, y));
            y += 123;
          }
        }
        y += 25;
      }
      for (let a of placed.keys()) for (let [k, b] of edges(a)) if (a < b && placed.has(b)) connect(a, b, k);
    }
    d.innerHTML =
      '<div class="row spread"><small>Сплошная линия — родство по прямой. Пунктир — остальные связи.</small><div class="row"><button id="minus" aria-label="Уменьшить">−</button><button id="center">В центр</button><button id="plus" aria-label="Увеличить">+</button></div></div><div class="canvas"><div class="bounds"><div class="diagram" style="width:' +
      W +
      'px;height:' +
      H +
      'px"><svg width="' +
      W +
      '" height="' +
      H +
      '" fill="none" stroke="var(--gold)" stroke-width="1.5">' +
      lines.join('') +
      '</svg>' +
      nodes.join('') +
      '</div></div></div>' +
      heading('Связи · ' + esc(nameOf(db[i])), 'person/' + i, 'Карточка') +
      '<div class="chips">' +
      edges(i)
        .map(([k, j]) => link(j, k + ' · ' + nameOf(db[j])))
        .join('') +
      '</div>';
    let wrap = $('.canvas'),
      scale = Math.min(1, Math.max(0.63, wrap.clientWidth / W));
    function zoom(n, center = true) {
      scale = Math.max(0.22, Math.min(2, n));
      $('.diagram').style.transform = 'scale(' + scale + ')';
      $('.bounds').style.cssText = 'width:' + W * scale + 'px;height:' + H * scale + 'px';
      if (center) {
        let [x, y] = placed.get(i);
        wrap.scrollLeft = (x + 82) * scale - wrap.clientWidth / 2;
        wrap.scrollTop = (y + 36) * scale - wrap.clientHeight / 2;
      }
    }
    zoom(scale);
    $('#minus').onclick = () => zoom(scale / 1.2);
    $('#plus').onclick = () => zoom(scale * 1.2);
    $('#center').onclick = () => zoom(1);
    let start = 0,
      base = 1,
      dist = (e) =>
        Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    wrap.ontouchstart = (e) => {
      if (e.touches.length === 2) {
        start = dist(e);
        base = scale;
      }
    };
    wrap.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches.length === 2 && start) {
          e.preventDefault();
          zoom((base * dist(e)) / start, false);
        }
      },
      { passive: false },
    );
  };
  v.querySelectorAll('select,input').forEach((x) => (x.onchange = draw));
  draw();
}
