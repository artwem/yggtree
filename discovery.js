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
  if (!visible(chap[c])) return '';
  const title = esc(source(chap[c]) + ' · ' + chap[c].title);
  return `<a href="#books/${c}/${p}">${title} · § ${p}</a>`;
}

// Ranking is shared by the search sheet and category filters.
function ranked(query, kind) {
  const q = norm(query);
  const hints = new Map(allowedClues().map(([id, label, ref]) => [id, { label, ref }]));
  const hits = [];
  for (const e of entities()) {
    if (kind && e.kind !== kind) continue;
    if (!q) {
      if (!query.trim()) hits.push([e, 0]);
      continue;
    }
    const names = [nameOf(e), e.name, e.s, ...(e.alt || []), ...(window.FORMS?.[e.id] || [])]
      .filter(Boolean).map(norm);
    const clue = hints.get(e.id);
    const hint = clue && norm(clue.label);
    if (names.includes(q)) hits.push([e, 0]);
    else if (hint === q) hits.push([e, 1, clue]);
    else if (names.some(n => n.startsWith(q))) hits.push([e, 2]);
    else if (names.some(n => n.includes(q))) hits.push([e, 3]);
    else if (names.some(n => near(n, q))) hits.push([e, 4]);
    else if (hint && (hint.includes(q) || near(hint, q))) hits.push([e, 5, clue]);
  }
  return hits.sort(([a, x], [b, y]) => x - y || nameOf(a).localeCompare(nameOf(b), 'ru'));
}

// A query can be a private passage. Keep it outside backups and only
// suggest it under the same visibility settings.
function recentQueries(value) {
  try {
    const key = 'yggtree.search';
    const { context, queries } = JSON.parse(localStorage.getItem(key) || '{}') || {};
    const current = context === treeFilter() && Array.isArray(queries)
      ? queries.filter(q => typeof q === 'string').slice(0, 6) : [];
    if (!norm(value || '')) return current;
    const updated = [value.trim().slice(0, 160), ...current.filter(q => norm(q) !== norm(value))].slice(0, 6);
    localStorage.setItem(key, JSON.stringify({ context: treeFilter(), queries: updated }));
    return updated;
  } catch {
    return [];
  }
}
function searchSuggestions() {
  const choices = (title, items) => items.length
    ? '<h2>' + title + '</h2><div class="chips">' + items.map(text =>
      '<button class="chip" data-clue>' + esc(text) + '</button>').join('') + '</div>' : '';
  const clues = allowedClues().map(([, label]) => label);
  const examples = clues.length ? clues : entities().slice(0, 4).map(nameOf);
  return choices('Недавние запросы', recentQueries()) + (choices('Например', examples) ||
    '<a class="panel row" href="#books">Выбрать прочитанные главы' + icon('right') + '</a>');
}

function searchGroup(out, type, items, limits) {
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

async function searchAtlas(out, value, limits) {
  const token = out.request = Symbol();
  const context = treeFilter();
  const q = norm(value);
  out.replaceChildren();
  if (!q) {
    out.innerHTML = searchSuggestions();
    return;
  }
  const exact = 'Точное совпадение';
  const groups = new Map();
  function add(type, render) {
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type).push(render);
  }
  function flush() {
    for (const [type, items] of groups) searchGroup(out, type, items, limits);
    groups.clear();
  }
  const hits = ranked(value);
  const seeds = new Set(hits.filter(([, rank]) => rank <= 1).map(([e]) => e.id));
  const found = new Set(hits.map(([e]) => e.id));
  for (const [e, rank, clue] of hits) {
    const group = !rank ? exact : clue ? 'По признаку' : e.kind;
    add(group, () => line(e) + (clue ? '<small>' + esc(clue.label) + ' · ' + citation(clue.ref) + '</small>' : ''));
  }
  if (seeds.size) {
    const index = kinship(!!S.safe);
    for (const seed of seeds)
      for (const [label, id] of (S.safe ? selectedEdges(seed, index, Object.keys(layers)) : relations(seed, true, index))) {
        if (found.has(id) || !db[id] || !eligible(db[id])) continue;
        found.add(id);
        add('Связанные записи', () => '<small>' + esc(nameOf(db[seed]) + ' · ' + label) + '</small>' + line(db[id]));
      }
  }
  const stories = availableStories();
  for (const e of stories) {
    const terms = [e.title, e.cycle, ...(e.lines || []), eventThemes[e.theme], ...e.versions.flatMap(v => [
      v.story, ...Object.values(v.roles),
      ...[...Object.keys(v.roles), ...v.places, ...v.objects].map(id => eventNames(v,id)),
    ])];
    if (terms.some(text => text && norm(text).includes(q)))
      add('События', () => '<p>' + eventAnchor(e) + '</p>');
  }
  flush();
  try {
    const books = await searchBooks(value);
    if (!out.isConnected || out.request !== token || context !== treeFilter()) return;
    for (const hit of books) add(hit.type, hit.render);
    flush();
    if (!out.children.length) out.innerHTML = empty('Совпадений нет. Попробуйте другое написание.');
  } catch (error) {
    if (!out.isConnected || out.request !== token || context !== treeFilter()) return;
    out.insertAdjacentHTML('beforeend', '<p role="status">Не удалось выполнить поиск по книгам.</p>');
    console.error(error);
  }
}

function recordVisit(route) {
  profile.visit(S, route);
  save();
}
function clearHistory() {
  try { localStorage.removeItem('yggtree.search'); } catch {}
  S.trail = [];
  S.recent = [];
  S.visitedAt = {};
  save();
}
function storyIndex() {
  return new Map(availableStories().map(e => [e.id, e]));
}
function historyEntries(events = storyIndex()) {
  return profile.visits(S).filter(({route}) => {
    const [type, id, n] = route.split('/');
    if (type === 'events') return events.has(id);
    if (type === 'books') return visible(chap[id]) && (!n || +n <= 10000);
    if (type === 'tree') return id === 'worlds' && db[n]?.world === n && imageKnown(db[n]);
    return type === 'person' && eligible(db[id]);
  });
}
function favoriteIndex() {
  return {
    stories: storyIndex(),
    facts: new Map(allFacts().map(f => [f.key, f])),
    scenes: new Map(availableEvents().map(e => [e.starId, e])),
  };
}
function favoriteEntries({ stories, facts, scenes } = favoriteIndex()) {
  return profile.saved(S).filter(({list, id}) => {
    if (list === 'stars') return eligible(db[id]);
    if (list === 'factStars') return facts.has(id);
    if (list === 'eventStars') return stories.has(id);
    if (list === 'sceneStars') return scenes.has(id);
    const [chapter, p] = id.split(':');
    return visible(chap[chapter]) && +p > 0 && +p <= 10000;
  });
}
// Local calendar boundaries also work on days when the clocks change.
function visitGroups(entries, now = new Date()) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(midnight);
  yesterday.setDate(midnight.getDate() - 1);
  const monday = new Date(midnight);
  monday.setDate(midnight.getDate() - (midnight.getDay() + 6) % 7);
  const groups = new Map(['Сегодня', 'Вчера', 'На этой неделе', 'Ранее'].map(title => [title, []]));
  for (const { route, at: time } of entries) {
    groups.get(time >= midnight ? 'Сегодня' : time >= yesterday ? 'Вчера' :
      time >= monday ? 'На этой неделе' : 'Ранее').push(route);
  }
  return groups;
}

function personalLink(href, type, title, image = '') {
  return `<a class="personal-link" href="#${href}">${image}<span><small>${type}</small>${esc(title)}</span></a>`;
}

function visitLink(route, stories, bookmark = false) {
  const [type, id, n] = route.split('/');
  if (type === 'events') {
    const event = stories.get(id);
    return event ? personalLink(route, 'Событие', event.title) : '';
  }
  if (type === 'books') {
    const c = chap[id];
    return c && visible(c) ? personalLink(route, bookmark ? 'Закладка' : 'Глава',
      (c.book === 'g' ? 'Гейман' : 'Светланов') + ' · ' + c.title + (n ? ' · § ' + n : '')) : '';
  }
  const world = type === 'tree' && id === 'worlds';
  const e = db[world ? n : id];
  if (!eligible(e)) return '';
  const title = ['vali','valiloki','skadi','skadiman'].includes(e.id)
    ? nameOf(e) + ' · ' + entryRole(e) : nameOf(e);
  return personalLink(route, world ? 'На карте' : e.kind, title, art(e));
}

function historyPage() {
  const stories = storyIndex();
  let html = '';
  for (const [title, routes] of visitGroups(historyEntries(stories))) {
    const items = routes.map(route => visitLink(route, stories)).join('');
    if (items) html += '<h2>' + title + '</h2>' + items;
  }
  root.innerHTML = '<div class="bk"><h1>История</h1>' +
    (S.trail.length || recentQueries().length ? '<button class="btn" id="clearTrail">Очистить историю</button>' : '') +
    (html || empty('Нет доступных посещений.')) + '</div>';
  if ($('#clearTrail')) $('#clearTrail').onclick = () => {
    if (!confirm('Очистить историю просмотров и недавние запросы? Прогресс, закладки и избранное сохранятся.')) return;
    clearHistory();
    historyPage();
  };
}

function savedPage(filter = 'all') {
  if (filter === 'history') return historyPage();
  const types = {
    all: ['', 'Все материалы'], people: ['stars', 'Карточки'], facts: ['factStars', 'Факты'],
    books: ['bookmarks', 'Закладки'], art: ['sceneStars', 'Картины'], events: ['eventStars', 'События'],
  };
  if (!Object.hasOwn(types, filter)) filter = 'all';
  const index = favoriteIndex();
  const { facts, stories, scenes } = index;
  const content = favoriteEntries(index).filter(({list}) => filter === 'all' || types[filter][0] === list)
    .map(({list, id}) => {
      if (list === 'sceneStars') {
        const scene = scenes.get(id);
        return scene ? '<section class="saved-picture"><small>Картина</small>' + visuals.figure(scene) + '</section>' : '';
      }
      const item = list === 'stars' ? visitLink('person/' + id, stories)
        : list === 'eventStars' ? visitLink('events/' + id, stories)
        : list === 'bookmarks' ? visitLink('books/' + id.replace(':', '/'), stories, true)
        : facts.has(id) ? personalLink('facts/' + id, 'Факт', facts.get(id).text) : '';
      return item ? '<div class="saved-row">' + item + star(list, id, 'Убрать из избранного') + '</div>' : '';
    }).join('');
  root.innerHTML = '<div class="bk"><h1>Избранное</h1><label>Показать <select id="savedFilter">' +
    Object.entries(types).map(([k, [, name]]) =>
      `<option value="${k}" ${k === filter ? 'selected' : ''}>${name}</option>`).join('') +
    '</select></label>' + (content || empty('Нет доступных записей в избранном.')) + '</div>';
  $('#savedFilter').onchange = e => go('saved', e.target.value);
}
