'use strict';

function storyParticipants(entry) {
  const people = new Map();
  for (const v of entry.versions) {
    for (const [id,role] of Object.entries(v.roles)) {
      if (!people.has(id)) people.set(id,role);
    }
  }
  return people;
}
function storyFilter(entries, {theme, hero}) {
  return entries.filter(e => (!theme || e.theme === theme) && (!hero || storyParticipants(e).has(hero)));
}
function storyCard(e) {
  const scene = e.scenes[0];
  const art = scene ? visuals.painting(scene) : '<span aria-hidden="true" class="storyOrnament">' + icon('diamond') + '</span>';
  const people = [...storyParticipants(e).keys()].slice(0,4).map(id => esc(nameOf(db[id]))).join(' · ');
  const lead = e.id === 'ragnarok' ? 'Боги собирают войско. На поле Вигрид их ждёт последняя битва.' : e.lines[0];
  const route = e.scenes.length > 1 ? e.id + '/' + scene.id : e.id;
  return '<a class="storyCard' + (scene ? ' painted' : '') + '" href="#events/' + route + '">' + art +
    '<span class="storyCopy"><strong>' + esc(e.title) + '</strong><span>' + esc(lead) +
    '</span><small>' + people + '</small></span></a>';
}

function storyFeed(entries, theme) {
  const filters = history.state?.storyFilters || {theme: Object.hasOwn(eventThemes,theme) ? theme : ''};
  const list = storyFilter(entries, filters);
  const buttons = [];
  if (filters.theme) buttons.push(eventThemes[filters.theme]);
  if (filters.hero) buttons.push(entries.some(e => storyParticipants(e).has(filters.hero)) ?
    nameOf(db[filters.hero]) : 'Участник недоступен');
  const sections = storyCycles.map(({title}) => {
    const group = list.filter(e => e.cycle === title);
    return group.length ? '<section><h2>' + esc(title) + '</h2>' + group.map(storyCard).join('') + '</section>' : '';
  }).join('');
  root.innerHTML = '<div class="storyFeed"><div class="row spread"><h1>События</h1>' +
    '<button class="chip" id="storyFilters">' + icon('tune') + ' Фильтры</button></div>' +
    '<p class="storyIntro">Истории собраны в сюжетные циклы. У разных рассказчиков порядок событий может отличаться.</p>' +
    atlasScope() + (buttons.length ? '<div class="chips"><button class="chip active" id="clearStories" aria-label="Сбросить фильтры">' +
      esc(buttons.join(' · ')) + ' ×</button></div>' : '') +
    (sections || empty(entries.length ? 'Таких историй нет. Измените фильтры.' :
      'Нет доступных историй. Отметьте прочитанные главы в разделе «Мои книги».') +
      '<a class="btn" href="#books">Мои книги</a>') + '</div>';
  bindAtlasScope();
  $('#storyFilters').onclick = e => atlasNav.open('storyFilters',{...filters,scope:S.scope},e.currentTarget);
  if ($('#clearStories')) $('#clearStories').onclick = () => applyStoryFilters({});
}
function applyStoryFilters(filters) {
  const {scope, ...storyFilters} = filters;
  if (scope && S.scope !== scope) setScope(scope);
  const hash = filters.theme ? '#events/theme/' + filters.theme : '#events';
  history.replaceState({...history.state,storyFilters,scroll:0,focus:null},'',hash);
  return atlasNav.render().then(() => $('#storyFilters')?.focus({preventScroll:true}));
}
function drawStoryFilters(filters) {
  const list = availableStories();
  const heroes = [...new Set(list.flatMap(e => [...storyParticipants(e).keys()]))]
    .map(id => [id, nameOf(db[id])]).sort((a,b) => a[1].localeCompare(b[1],'ru'));
  const themes = Object.entries(eventThemes).filter(([id]) => list.some(e => e.theme === id));
  const select = (name,label,options,all) => '<label>' + label + '<select name="' + name + '">' +
    [['',all], ...options].map(([value,text]) => '<option value="' + value + '"' +
      (filters[name] === value ? ' selected' : '') + '>' + esc(text) + '</option>').join('') + '</select></label>';
  const dialog = sheet('Фильтры событий', '<form class="storyFilters">' +
    select('scope','Источник',[['g','Гейман'],['s','Светланов']],'Обе книги') +
    select('theme','Подборка',themes,'Все темы') + select('hero','Участник',heroes,'Все участники') +
    '<div class="row spread"><button class="chip" type="reset">Сбросить</button>' +
    '<button class="btn" type="submit">Показать</button></div></form>');
  const form = dialog.querySelector('form.storyFilters');
  const read = () => {
    const data = Object.fromEntries(new FormData(form));
    data.scope ||= 'all';
    return data;
  };
  form.onchange = () => atlasNav.updateLayer(read());
  form.onreset = e => {
    e.preventDefault();
    for (const s of form.querySelectorAll('select')) s.value = '';
    form.onchange();
  };
  form.onsubmit = e => {
    e.preventDefault();
    const chosen = read();
    const key = history.state.pageKey;
    addEventListener('popstate', () => {
      if (history.state?.pageKey === key && !history.state.layer) applyStoryFilters(chosen);
    }, {once:true});
    atlasNav.back();
  };
}

function storySources(e) {
  return '<details class="panel storySources"><summary>Факты и источники</summary>' + e.versions.map(v => {
    const c = chap[v.chapter];
    const facts = v.facts.map(i => '<li><a href="#facts/' + c.id + '-' + i + '">' +
      esc(c.facts[i].text) + '</a></li>').join('');
    return '<h3><a href="#books/' + c.id + '">' + source(c) + ' · ' + esc(c.title) + '</a></h3>' +
      (facts ? '<ul>' + facts + '</ul>' : '') + '<div class="chips">' + v.paragraphs.map(p =>
        '<a class="chip" href="#books/' + c.id + '/' + p + '">§ ' + p + '</a>').join('') + '</div>';
  }).join('') + '</details>';
}
// Explicit continuations, never inferred from neighbours in the feed.
const storyArcs = [
  'song gylfi', 'ice creation logs', 'brood feed binding', 'hair hammer gifts',
  'wall mare', 'peace boat news drill mead', 'ox apples skadi', 'loss bride',
  'bone glove utgard', 'race duel basket', 'cage seat', 'pot cup ale',
  'dream play farewell ride', 'servant net brothers', 'ragnarok dawn',
  'bredi rerir oak-sword signy prison older trap rivals choice disguise smith anvil',
  'otter andvari', 'fleet trail heart awake rhine potion succession flames memory demand widow marriage welcome hearts',
  'mime log contest talisman raid chest wings home',
].map(chain => chain.split(' '));
function storyContext(e, entries, forward) {
  const links = new Map();
  for (const arc of storyArcs) {
    const index = arc.indexOf(e.id);
    if (index < 0) continue;
    const target = entries.find(x => x.id === arc[index + (forward ? 1 : -1)]);
    if (target && target.versions.some(v => e.versions.some(other => other.chapter[0] === v.chapter[0])))
      links.set(target.id, '<p>' + eventAnchor(target) + ' · ' + esc(target.lines[0]) + '</p>');
  }
  const seen = new Set(links.keys());
  const html = [...links.values()].join('') + e.versions.map(v => eventNeighbors(e.id,v,forward,seen)).join('');
  return html ? '<h2>' + (forward ? 'Что было дальше' : 'Предыстория') + '</h2>' + html : '';
}
function storyStrip(pages, label) {
  if (pages.length < 2) return pages.join('');
  return '<section class="storySeries" aria-label="' + label + '"><div data-strip class="storyPages">' +
    pages.map(p => '<div>' + p + '</div>').join('') +
    '</div><div class="row spread"><button class="chip" aria-label="Предыдущая сцена">' + icon('back') +
    '</button><span aria-live="polite"></span><button class="chip" aria-label="Следующая сцена">' +
    icon('right') + '</button></div></section>';
}
function bindStorySeries() {
  for (const section of root.querySelectorAll('.storySeries')) {
    const pages = section.querySelector('.storyPages');
    const [prev,next] = section.querySelectorAll('.row > button');
    const label = section.querySelector('[aria-live]');
    const index = () => Math.round(pages.scrollLeft / pages.clientWidth);
    const update = () => {
      const i = index();
      label.textContent = 'Сцена ' + (i+1) + ' из ' + pages.childElementCount;
      prev.disabled = i <= 0;
      next.disabled = i >= pages.childElementCount-1;
    };
    prev.onclick = () => pages.scrollLeft = (index()-1)*pages.clientWidth;
    next.onclick = () => pages.scrollLeft = (index()+1)*pages.clientWidth;
    pages.onscroll = update;
    update();
  }
}

function storyArticle(e, entries, sceneId) {
  const people = storyParticipants(e);
  const related = key => [...new Set(e.versions.flatMap(v => v[key]))];
  const places = related('places'), objects = related('objects');
  const ids = [...people.keys(),...places,...objects];
  const text = (value,chapter) => articleText(value,{ids,chapter});
  const brief = id => '<a data-preview href="#person/' + id + '">' + esc(nameOf(db[id])) + '</a>';
  const links = (title, items) => items.length ? '<h2>' + title + '</h2><div class="chips">' +
    items.map(brief).join('') + '</div>' : '';
  const roles = [...people].map(([id,role]) => '<li>' + brief(id) + ' · ' + text(role) + '</li>').join('');
  const versions = e.differences ? '<h2>Различия в пересказах</h2>' + e.versions.map(v =>
    '<p><b>' + source(chap[v.chapter]) + '.</b> ' +
    text(e.differences[v.chapter[0] === 'g' ? 0 : 1],v.chapter) + '</p>').join('') : '';
  const art = storyStrip(e.scenes.map(s => {
    const v = s.versions[0];
    const credit = s.versions.length < e.versions.length ? '<b>' + source(chap[v.chapter]) + '.</b> ' : '';
    const caption = e.scenes.length > 1 || credit ?
      '<p class="storyCaption">' + credit + text(v.story,v.chapter) + '</p>' : '';
    return visuals.picture(s,false) + caption;
  }), 'Иллюстрации');
  const paragraphs = e.lines.map(line => '<p>' + text(line,e.versions.length === 1 ? e.versions[0].chapter : null) + '</p>');
  const pages = [];
  if (['ragnarok','utgard'].includes(e.id)) {
    const size = e.id === 'utgard' ? 2 : 4;
    for (let i=0; i<paragraphs.length; i+=size) pages.push(paragraphs.slice(i,i+size).join(''));
  }
  const narrative = pages.length ? storyStrip(pages, 'Рассказ по сценам') : paragraphs.join('');
  const collection = history.state?.storyCollection;
  const order = collection?.ids || entries.map(item => item.id);
  const next = order.slice(order.indexOf(e.id)+1).map(id => entries.find(x => x.id === id)).find(Boolean);
  const onward = next ? '<a id="nextStory" class="btn" href="#events/' + next.id + '">Далее · ' +
    esc(next.title) + icon('right') + '</a>' : '<a id="endStories" class="btn" href="#events">К подборке</a>';
  const glossary = e.id === 'ragnarok' ? links('В Атласе',['ragnarok','fimbulwinter'].filter(id =>
    eligible(db[id]) && visibleRefs(db[id]).some(r => e.versions.some(v => v.chapter === r.id)))) : '';
  root.innerHTML = '<article class="eventDetail"><div class="storyTitle"><h1>' + esc(e.title) + '</h1>' +
    star('eventStars', e.id, 'Избранное · событие ' + e.title) + '</div>' + atlasScope() + art +
    '<div class="storyText">' + narrative + '</div>' +
    (roles ? '<h2>Участники</h2><ul class="storyRoles">' + roles + '</ul>' : '') +
    links('Места',places) + links('Предметы',objects) + storyContext(e,entries,false) +
    storyContext(e,entries,true) + versions + glossary + storySources(e) + onward + '</article>';
  bindAtlasScope();
  bindStorySeries();
  const pos = e.scenes.findIndex(s => s.id === sceneId);
  if (pos > 0) {
    const strip = root.querySelector('.storyPages');
    strip.scrollLeft = pos * strip.clientWidth;
  }
}
function drawStories(id, extra) {
  const entries = availableStories();
  if (!id || id === 'theme') return storyFeed(entries,extra);
  const e = entries.find(e => e.id === id || e.scenes.some(s => s.id === id));
  if (!e) {
    root.innerHTML = '<h1>События</h1>' + empty('История недоступна. Проверьте источник и отметки прочитанных глав.') +
      '<a class="btn" href="#events">К событиям</a>';
    return;
  }
  recordVisit('events/' + e.id);
  storyArticle(e,entries,extra || (history.state.storyCollection && id === e.id ? null : id));
}
// Keep only identifiers in browser history. The reader always intersects the
// saved order with the current source and reading progress before going on.
function followStory(ev) {
  const a = ev.target.closest('a[href^="#events"]');
  if (!a || ev.defaultPrevented || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
  const origin = a.closest('.storyFeed, .atlasGrid, [data-story-collection]');
  if (!origin && a.id !== 'nextStory' && a.id !== 'endStories') return;
  const previous = history.state.storyCollection;
  if (a.id === 'endStories') {
    if (!previous?.depth) return;
    ev.preventDefault();
    history.go(-previous.depth);
    return;
  }
  if (!origin && !previous) return;
  const ids = origin ? [...new Set([...origin.querySelectorAll('a[href^="#events/"]')].map(link => {
    const id = link.hash.split('/')[1];
    return eventsById.get(id)?.storyId || id;
  }))] : previous.ids;
  ev.preventDefault();
  atlasNav.visit(a.hash, {storyCollection:{ids, depth:origin ? 1 : previous.depth+1}},a);
}
