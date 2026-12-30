'use strict';

// Each clue has independent evidence in each edition.
const clues = [
  ['sleipnir', 'восьминогий конь', ['g15', 150], ['g47', 96], ['s11', 46], ['s7', 15]],
  ['thor', 'бог грома', ['g2', 16], ['g47', 101], ['s7', 20]],
  ['heimdall', 'страж моста', ['g44', 56], ['s7', 26], ['s11', 2]],
  ['jormungandr', 'мировая змея', ['g16', 26], ['g32', 71], ['s8', 20], ['s17', 2]],
  ['fenrir', 'волк сын Локи', ['g47', 111], ['s8', 2]],
  ['mjolnir', 'молот', ['g2', 18], ['g12', 135], ['s7', 22], ['s9', 37]],
];
function allowedClues() {
  return clues.flatMap(([id, label, ...refs]) => {
    const ref = refs.find(([c]) => visible(chap[c]));
    return ref && eligible(db[id]) ? [[id, label, ref]] : [];
  });
}
function citation([c, p]) {
  const title = esc(source(chap[c]) + ' · ' + chap[c].title);
  return visible(chap[c]) ? `<a href="#books/${c}/${p}">${title} · § ${p}</a>` : title;
}
async function searchAtlas(out, value, limits) {
  const token = out.request = Symbol();
  const q = norm(value);
  out.replaceChildren();
  if (!value.trim()) {
    out.innerHTML = '<div class="chips">' + allowedClues().map(([, label]) =>
      `<button class="chip" data-clue>${label}</button>`).join('') + '</div>';
    return;
  }
  const groups = new Map();
  function add(type, render) {
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type).push(render);
  }
  const exact = 'Точное совпадение';
  const hits = q ? ranked(value) : [];
  const seeds = new Set(hits.filter(([, rank]) => !rank).map(([e]) => e.id));
  const found = new Set(hits.map(([e]) => e.id));
  for (const [e, rank] of hits) add(rank ? e.kind : exact, () => line(e));
  for (const [id, label, ref] of allowedClues()) {
    if (!q || !(norm(label).includes(q) || near(norm(label), q))) continue;
    if (q === norm(label)) seeds.add(id);
    if (!found.has(id)) {
      found.add(id);
      add('По признаку', () => line(db[id]) + '<small>' + esc(label) + ' · ' + citation(ref) + '</small>');
    }
  }
  if (seeds.size) {
    const index = kinship(!!S.safe);
    for (const seed of seeds)
      for (const [label, id] of (S.safe ? selectedEdges(seed, index, Object.keys(layers)) : relations(seed, true, index))) {
        if (found.has(id)) continue;
        found.add(id);
        add('Связанные записи', () => '<small>' + esc(nameOf(db[seed]) + ' · ' + label) + '</small>' + line(db[id]));
      }
  }
  for (const e of availableEvents()) {
    const terms = [e.title, eventThemes[e.theme], ...e.versions.flatMap(v => [
      v.story, v.before, v.after, ...Object.values(v.roles),
      ...[...Object.keys(v.roles), ...v.places, ...v.objects].map(id => eventNames(v,id)),
    ])];
    if (q && terms.some(text => norm(text).includes(q)))
      add('События', () => '<p>' + eventAnchor(e) + '</p>');
  }
  const books = await searchBooks(value);
  if (!out.isConnected || out.request !== token) return;
  for (const hit of books) add(hit.exact ? exact : hit.type, hit.render);
  if (!groups.size) out.innerHTML = empty('Совпадений нет. Попробуйте другое написание.');
  for (const type of [exact, 'По признаку', ...[...groups.keys()].filter(k => k !== exact && k !== 'По признаку')]) {
    const items = groups.get(type);
    if (!items) continue;
    const block = document.createElement('details');
    block.className = 'panel searchGroup';
    block.open = true;
    block.innerHTML = `<summary>${esc(type)} · ${items.length}</summary><div></div><button class="chip">Показать ещё</button>`;
    const more = block.querySelector('button');
    const firstPage = limits?.[out.children.length] || 6;
    let count = 0;
    more.onclick = () => {
      const page = items.slice(count, count + (count ? 6 : firstPage));
      block.querySelector('div').insertAdjacentHTML('beforeend', page.map(render => render()).join(''));
      count += page.length;
      block.limit = count;
      more.hidden = count >= items.length;
    };
    more.onclick();
    out.append(block);
  }
}

// Previews are transient. Search results have their own Back destination.
function sheet(title, html, opener = document.activeElement, restoring = false) {
  opener?.focus({ preventScroll: true });
  if (!restoring) rememberPage();
  const dialog = document.createElement('dialog');
  dialog.id = 'sheet';
  dialog.setAttribute('aria-label', title);
  dialog.innerHTML = `<div class="row spread grip"><b>${esc(title)}</b><button class="chip">Закрыть</button></div>${html}`;
  document.body.append(dialog);
  if (!restoring) history.pushState({ ...history.state, sheet: true }, '');
  dialog.showModal();
  dialog.querySelector('button').onclick = () => history.back();
  dialog.onkeydown = e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      history.back();
    }
  };
  dialog.oncancel = e => { e.preventDefault(); history.back(); };
  let start;
  dialog.ontouchstart = e => { start = !dialog.scrollTop && e.touches.length === 1 ? e.touches[0].clientY : null; };
  dialog.ontouchend = e => {
    if (start != null && e.changedTouches[0].clientY - start > 70) history.back();
  };
  dialog.onclick = e => {
    const a = e.target.closest('a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (a.hash === location.hash) return history.back();
    const selection = a.matches('.entry')
      ? [...a.parentElement.querySelectorAll('.entry')].map(x => x.hash.split('/')[1]) : undefined;
    const input = dialog.querySelector('input[type=search]');
    if (input) {
      const groups = [...dialog.querySelectorAll('.searchGroup')];
      const search = {
        value: input.value, scroll: dialog.scrollTop, href: a.hash,
        limits: groups.map(g => g.limit), opened: groups.map(g => g.open),
      };
      history.replaceState({ ...history.state, search }, '');
    }
    dialog.close();
    dialog.remove();
    const state = { ready: true, internal: true, selection };
    if (input) history.pushState(state, '', a.hash);
    else history.replaceState(state, '', a.hash);
    render();
  };
  return dialog;
}
function openSearch(saved) {
  const dialog = sheet('Поиск · ' + $('#scope').selectedOptions[0].textContent,
    '<label class="find row">' + icon('search') +
    '<input type="search" maxlength="160" placeholder="Имя, признак или фраза" aria-label="Поиск по атласу" autocomplete="off"></label><section></section>', $('#discover'), !!saved);
  const input = dialog.querySelector('input');
  const out = dialog.querySelector('section');
  input.oninput = () => searchAtlas(out, input.value);
  dialog.addEventListener('click', e => {
    if (e.target.matches('[data-clue]')) {
      input.value = e.target.textContent;
      input.oninput();
      input.focus();
    }
  });
  if (!saved) {
    input.oninput();
    input.focus();
    return;
  }
  input.value = saved.value;
  const ready = searchAtlas(out, saved.value, saved.limits);
  const request = out.request;
  ready.then(() => {
    if (!dialog.isConnected || out.request !== request) return;
    out.querySelectorAll('.searchGroup').forEach((g, i) => g.open = saved.opened[i] ?? true);
    dialog.scrollTop = saved.scroll;
    const target = [...out.querySelectorAll('a')].find(a => a.hash === saved.href && a.getClientRects().length);
    target?.focus({ preventScroll: true });
  });
}
function preview(id, context, opener) {
  const e = db[id];
  if (!e || !eligible(e)) return;
  const from = $('.profile h1, #worldInfo h2')?.textContent;
  sheet('Краткая справка', `<div class="preview">${art(e)}<small>${esc([from, context].filter(Boolean).join(' · '))}</small>
    <h2>${esc(nameOf(e))}</h2><p>${esc(S.safe === 2 ? e.kind : e.desc)}</p>
    <a class="btn primary" href="#person/${id}">Полная карточка</a></div>`, opener);
}
function recordVisit(route) {
  S.trail = [route, ...S.trail.filter(x => x !== route)].slice(0, 100);
  save();
}
function validCollections(data) {
  const patterns = {
    bookmarks: /^[gs]\d+:\d+$/,
    sceneStars: /^[gs]\d+$/,
    eventStars: /^[a-z0-9_-]+$/,
    trail: /^(?:(?:person|tree\/worlds|events)\/[a-z0-9_-]+|books\/[gs]\d+\/\d+)$/,
  };
  return Object.entries(patterns).every(([key, pattern]) => !(key in data) ||
    (Array.isArray(data[key]) && data[key].every(x => typeof x === 'string' && pattern.test(x))));
}
function fragment(c, p) {
  return chap[c] && visible(chap[c]) && Number.isInteger(+p) && +p > 0 && +p <= 10000
    ? '<div class="panel">' + citation([c, +p]) + '</div>' : '';
}
function visitLink(route) {
  const [type, id, n] = route.split('/');
  if (type === 'events') {
    const e = availableEvents().find(item => item.id === id);
    return e ? '<div class="panel">' + eventAnchor(e) + '</div>' : '';
  }
  if (type === 'books') return fragment(id, n);
  if (type === 'tree' && id === 'worlds' && db[n]?.world === n && plateAllowed(db[n]))
    return `<a class="panel row" href="#tree/worlds/${n}">На карте · ${esc(nameOf(db[n]))}</a>`;
  return type === 'person' && Object.hasOwn(db, id) && eligible(db[id]) ? line(db[id]) : '';
}
function savedPage(filter = 'all') {
  const tabs = { all: 'Все', people: 'Карточки', facts: 'Факты', books: 'Закладки', art: 'Картины', events: 'События', history: 'История' };
  const sections = {
    people: () => S.stars.map(id => visitLink('person/' + id)).join(''),
    facts: () => allFacts().filter(f => S.factStars.includes(f.key)).map(fact).join(''),
    books: () => S.bookmarks.map(x => fragment(...x.split(':'))).join(''),
    events: () => availableEvents().filter(e => S.eventStars.includes(e.id))
      .map(e => '<div class="panel">' + eventAnchor(e) + star('eventStars',e.id) + '</div>').join(''),
    art: () => availableEvents().filter(e => S.sceneStars.includes(e.starId)).map(visuals.figure).join(''),
  };
  const content = filter === 'history' ? S.trail.map(visitLink).join('') :
    Object.entries(sections).map(([k, render]) => {
      if (filter !== 'all' && filter !== k) return '';
      const html = render();
      return html ? '<h2>' + tabs[k] + '</h2><section>' + html + '</section>' : '';
    }).join('');
  root.innerHTML = '<h1>Избранное</h1><div class="chips">' +
    Object.entries(tabs).map(([k, label]) => `<a class="chip ${filter === k ? 'active' : ''}" href="#saved${k === 'all' ? '' : '/' + k}">${label}</a>`).join('') +
    '</div>' + (filter === 'history' && S.trail.length ? '<button class="btn" id="clearTrail">Очистить историю</button>' : '') +
    (content || empty(filter === 'history' ? 'Нет доступных посещений.' : 'Нет доступных записей в избранном.'));
  if ($('#clearTrail')) $('#clearTrail').onclick = () => {
    S.recent = [];
    S.trail = [];
    save();
    savedPage(filter);
  };
}
