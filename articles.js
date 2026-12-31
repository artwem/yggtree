'use strict';

// Longest complete name first. Homonyms retain all candidates until the
// context selects one. A source filter alone cannot resolve a homonym.
const articleNames = (() => {
  const index = new Map();
  // Editorial text also uses inflections absent from the source index.
  const extra = {
    hvergelmir:['Хвергельмира'], hodr:['Хёду'], jarnsaxa:['Ярнсаксы'], fulla:['Фуллой'],
    rerir:['Рериру'], muninn:['Мунином'], huginn:['Хугином'], gleipnir:['Глейпниром'],
    lit:['Лита'], rhine:['Рейне'], slagfid:['Слагфиду','Слагфидом'], odin:['Больверка'],
    hymir:['Хюмиром'], vala:['Валу'], gram:['Грама'],
    jormungandr:['Мировой змей','Мировым змеем'],
  };
  for (const e of DATA) {
    for (const name of [e.name, e.s, ...e.alt, ...(window.FORMS?.[e.id] || []), ...(extra[e.id] || [])]) {
      if (!name) continue;
      const key = name.replaceAll('ё', 'е').replaceAll('Ё','Е');
      if (!index.has(key)) index.set(key, new Set());
      index.get(key).add(e.id);
    }
  }
  for (const [name, ids] of [...index]) {
    if (name.includes(' ') && !name.includes('-')) index.set(name[0].toLowerCase()+name.slice(1),ids);
  }
  const names = [...index.keys()].sort((a,b) => b.length - a.length)
    .map(n => n.replace(/[.*+?^\$\{\}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp('(?<![\\p{L}\\p{N}-])(?:' + names.join('|') + ')(?![\\p{L}\\p{N}-])', 'gu');
  return (text, { ids = [], chapter, self } = {}) => {
    const matches = [];
    const normalized = text.replaceAll('ё','е').replaceAll('Ё','Е');
    for (const m of normalized.matchAll(pattern)) {
      const start = m.index, end = start + m[0].length;
      const candidates = [...index.get(m[0])];
      if (m[0] === 'Один' && /^ (из|глаз|башмак|Вали|родился|раз|день|за другим)(?=\P{L}|$)/u.test(text.slice(end))) continue;
      let choice = candidates;
      if (choice.length > 1) {
        const contextual = candidates.filter(id => ids.includes(id) || id === self);
        const here = candidates.filter(id => chapter && refs(db[id]).some(r => r.id === chapter));
        if (contextual.length === 1) choice = contextual;
        else if (here.length === 1) choice = here;
        else if (m[0] === 'Хель' && !/в $/.test(text.slice(0,start))) choice = ['hel'];
      }
      if (choice.length !== 1 || choice[0] === self || !eligible(db[choice[0]])) continue;
      if (chapter && !refs(db[choice[0]]).some(r => r.id === chapter)) continue;
      matches.push({ id: choice[0], start, end });
    }
    return matches;
  };
})();

function articleText(text, context = {}) {
  let html = '', at = 0;
  for (const { id, start, end } of articleNames(text, context)) {
    html += esc(text.slice(at, start)) + '<a class="mention" data-preview href="#person/' +
      id + '">' + esc(text.slice(start, end)) + '</a>';
    at = end;
  }
  return html + esc(text.slice(at));
}

function articleFacts(e) {
  const chapters = new Set(visibleRefs(e).map(r => r.id));
  return allFacts().filter(f => chapters.has(f.c.id) &&
    articleNames(f.text, {chapter:f.c.id}).some(m => m.id === e.id));
}
function articleIntro(e, facts, stories) {
  const id = e.id;
  const homonyms = {rind:'vali', noatun:'skadi', njord:'skadi', mon:'egilarcher'};
  const context = {self:id, ids:[...e.parents, ...e.partners, ...e.links.map(([,i]) => i), homonyms[id]]};
  if (S.safe) {
    facts ??= articleFacts(e);
    const clue = allowedClues().find(([who]) => who === id);
    const account = (stories || availableStories()).flatMap(event => event.versions).find(v => v.roles[id]);
    const lead = facts[0] ? articleText(facts[0].text, {self:id, chapter:facts[0].c.id})
      : account ? articleText(account.roles[id], {self:id, chapter:account.chapter, ids:Object.keys(account.roles)})
      : '';
    return { role:esc(clue?.[1] || entryRole(e)), lead };
  }

  const role = id === 'laerad' ? 'часть мирового ясеня' :
    S.scope === 's' && ['tanngrisnir','tanngnjostr'].includes(id) ? 'козёл Тора' :
    S.scope === 's' && ['ve','vili'].includes(id) ? 'брат Одина' : roleOf(e);
  return {role:articleText(role, context), lead:articleText(articleDescription(e), context)};
}

function articleDescription(e) {
  const id = e.id;
  const texts = retellings[id];
  let lead = editionLeads[S.scope]?.[id] || shortLeads[id] || e.desc;
  if (texts) {
    lead = texts[0];
    if (S.scope !== 'all') lead += ' ' + texts[S.scope === 'g' ? 1 : 2];
    else if (id === 'sjofn') lead += ' У Геймана её зовут Сьёвн, у Светланова — Сйофн.';
  }
  return lead;
}

const eddaStanzas = [
  [18, 'saehrimnir valhalla', 'Вепря Сэхримнира варят для воинов каждый день. К вечеру он снова цел.'],
  [19, 'odin geri freki', 'Один угощает Гери и Фреки своей едой. Ему самому хватает вина.'],
  [20, 'odin huginn muninn', 'Один беспокоится за обоих воронов, но больше всего боится, что не вернётся Мунин — память.'],
  [25, 'heidrun valhalla laerad', 'На крыше чертога стоит коза Хейдрун. Она кормится ветвями, а воины получают от неё мёд.'],
  [26, 'heidrun hvergelmir', 'Рядом с козой кормится олень. Капли с его рогов попадают в источник Хвергельмир.'],
  [32, 'ratatosk yggdrasil nidhogg', 'Рататоск бегает по стволу ясеня и переносит слова между орлом и драконом.'],
];
function edda(id) {
  if (S.safe || S.scope !== 'all') return '';
  const rows = eddaStanzas.filter(([,ids]) => !id || ids.split(' ').includes(id));
  if (!rows.length) return '';
  return '<p class="muted">«Речи Гримнира» · пересказ по переводу и комментариям Генри Беллоуза</p>' +
    rows.map(([n,ids,text]) => '<div class="stanza"><p>' + articleText(text,{ids:ids.split(' '),self:id}) +
      '</p><a href="https://sacred-texts.com/book/the-poetic-edda/grimnismol" target="_blank" rel="noopener">Строфа ' +
      n + ' ↗</a></div>').join('');
}
function differences(id) {
  if (S.safe || S.scope !== 'all' || !retellings[id] || !eligible(db[id])) return '';
  return ['Гейман','Светланов'].map((name,i) => '<p><b>' + name + '</b> · ' +
    articleText(retellings[id][i+1], {self:id}) + '</p>').join('');
}
function articleSection(title, html, key) {
  return html ? '<section class="articleSection" id="' + key + '"><h2>' + title + '</h2>' + html + '</section>' : '';
}
function articleDetails(title, html, key = '') {
  return html ? '<details class="articleDetails"' + (key ? ' id="' + key + '"' : '') +
    '><summary>' + title + '</summary>' + html + '</details>' : '';
}
function articlePairs(id) {
  if (S.safe) return '';
  return PAIRS.filter(([a,b]) => (a === id || b === id) && pairInScope(a,b) && eligible(db[a]) && eligible(db[b]))
    .map(([a,b,text]) => {
      const other = db[a === id ? b : a];
      return '<div class="distinction"><a data-preview href="#person/' + other.id + '">' + art(other) +
        '<b>' + esc(nameOf(other)) + '</b></a><p>' + articleText(text,{self:id,ids:[a,b]}) + '</p></div>';
    }).join('');
}
function articleChapters(e, facts) {
  const chapters = new Map();
  for (const {id,p} of visibleRefs(e)) {
    if (!chapters.has(id)) chapters.set(id,new Set());
    chapters.get(id).add(p);
  }
  return [...chapters].map(([id,paragraphs]) => {
    const c = chap[id];
    return '<div class="articleChapter"><a href="#books/' + id + '">' + source(c) + ' · ' + esc(c.title) +
      '</a><div class="chips">' + [...paragraphs].map(p => '<a class="chip" href="#books/' + id + '/' + p +
        '">Перейти к отрывку · § ' + p + '</a>').join('') + '</div>' +
      facts.filter(f => f.c.id === id).map(f => '<a class="factLink" href="#facts/' + f.key + '">' +
        esc(f.text) + icon('right') + '</a>').join('') + '</div>';
  }).join('');
}

// Kinship records are symmetric. Describe the person at the other end
// from this card's perspective. Keep a neutral term across differing accounts.
const articleKin = {
  female:new Set(('bestla jord laufey freya frigg rind sif thrud nanna sigyn hel angrboda skadi gerd aurboda ' +
    'gunnlod roskva grid jarnsaxa sol ljod signy hjordis gudrun krimhild bodvild idunn ran embla lif groa ' +
    'borghild brynhild glaumvor kostbera').split(' ')),
  male:new Set(('bor buri odin vili ve thor loki farbauti freyr njord tyr baldr hodr vali vidar ullr magni modi ' +
    'forseti hermod valiloki narvi fenrir bolthorn thjazi gymir baugi gilling suttung sleipnir svadilfari thjalfi ' +
    'egil fjolnir heimdall bragi mundilfari mani thrudgelmir ymir sigi rerir grimir volsung sigmund sinfjotli ' +
    'siggeir gilimi alf hjalprek otr hreidmar fafnir regin sigurd gjuki gunnar hogni guttorm volund vadi slagfid ' +
    'egilarcher nidud grani aegir ask lifthrasir aurvandil atli').split(' ')),
};
function articleRelation(self, id, label) {
  if (S.safe) return label;
  const pair = {Родитель:['Мать','Отец'],Ребёнок:['Дочь','Сын'],Супруги:['Жена','Муж']}[label];
  if (!pair) return label;
  if (self === 'sleipnir' && id === 'loki') return 'Мать';
  if (id === 'jormungandr') return S.scope === 'all' ? label : pair[S.scope === 's' ? 0 : 1];
  return articleKin.female.has(id) ? pair[0] : articleKin.male.has(id) ? pair[1] : label;
}

function articleLinks(e) {
  const close = new Map(), things = new Map(), sources = new Map();
  function add(label,id,proof = [],isItem = false) {
    if (id === e.id || !db[id] || !eligible(db[id])) return;
    if (isItem || db[id].kind === 'Предметы') {
      things.set(id,things.get(id) || close.get(id) || label);
      close.delete(id);
    } else if (!close.has(id) && !things.has(id)) close.set(id,label);
    for (const [c,p] of proof) {
      if (!visible(chap[c])) continue;
      if (!sources.has(id)) sources.set(id,new Map());
      sources.get(id).set(c + '-' + p, citation([c,p]));
    }
  }
  const family = kinship();
  for (const [role,id,proof] of family.records.get(e.id) || []) add(articleRelation(e.id,id,role),id,proof);
  for (const [,a,b,forward,back,...refs] of documented) {
    if (a !== e.id && b !== e.id) continue;
    const proof = refs.filter(([c]) => visible(chap[c]));
    if (proof.length) add(a === e.id ? forward : back,a === e.id ? b : a,proof);
  }
  for (const [id,c,p] of inhabitantRows(e.id))
    add(worldPoints[e.id] ? 'Обитатель или страж' : 'Мир',id,[[c,p]]);
  for (const [c,p,ids] of peoples[e.id] || [])
    if (visible(chap[c])) for (const id of ids.split(' ')) add('Представитель',id,[[c,p]]);
  for (const [who,ids,c,p] of companions) {
    if (!visible(chap[c])) continue;
    for (const id of ids.split(' ')) {
      if (who === e.id) add(db[id].kind === 'Предметы' ? 'Предмет' : 'Спутник',id,[[c,p]],true);
      if (id === e.id) add('Связь',who,[[c,p]]);
    }
  }
  for (const [item,notes] of Object.entries(plateNotes)) {
    for (const [c,p,,ids] of notes) {
      if (!visible(chap[c])) continue;
      for (const id of ids.split(' ')) {
        if (id === e.id) add('Предмет',item,[[c,p]],true);
        if (item === e.id) add('Связь',id,[[c,p]]);
      }
    }
  }
  if (!S.safe && S.scope === 'all') {
    for (const [label,id] of relations(e.id,true,family)) {
      if (close.has(id) || things.has(id) || label.startsWith('←')) continue;
      add(label,id,[],label === 'Спутник');
    }
  }
  function card([id,label]) {
    const other = db[id];
    const hint = !S.safe && ['vali','valiloki','skadi','skadiman'].includes(id) ? ' · ' + other.role : '';
    return '<a data-preview href="#person/' + id + '">' +
      (imageKnown(other) ? plateThumb(other) : sigil(other)) +
      '<span><b>' + esc(nameOf(other)) + '</b><small>' + esc(label + hint) + '</small></span></a>';
  }
  function grid(items) {
    return items.length ? '<div class="articleLinks">' + items.map(card).join('') + '</div>' : '';
  }
  const first = [...close];
  const proof = [...sources].map(([id,list]) => '<div class="relation"><b>' + esc(nameOf(db[id])) +
    '</b><div class="chips">' + [...list.values()].map(html => '<span>' + html + '</span>').join('') +
    '</div></div>').join('');
  return {
    close:grid(first.slice(0,6)) + articleDetails('Другие связи',grid(first.slice(6)),'otherLinks'),
    things:grid([...things]), proof,
  };
}

function articleStories(e, all) {
  const stories = all.filter(ev => ev.scenes.length && ev.versions.some(v =>
    v.roles[e.id] || v.objects.includes(e.id) || v.places.includes(e.id) ||
    (e.kind === 'События' && visibleRefs(e).some(r => r.id === v.chapter))));
  if (!stories.length) return '';
  return '<div class="articleStories" data-strip>' + stories.map(ev =>
    '<a href="#events/' + ev.id + '">' + visuals.painting(ev.scenes[0]) + '<b>' + esc(ev.title) + '</b></a>'
  ).join('') + '</div>';
}

function articlePortrait(e) {
  if (!imageKnown(e)) return sigil(e);
  if (hasPlate(e)) {
    const kind = worldPoints[e.id] ? 'worlds' : peoples[e.id] ? 'portraits' : plateNotes[e.id] ? 'items' : 'creatures';
    return plateButton(e,kind);
  }
  if (!portraitImage(e)) return sigil(e);
  return '<button class="portraitZoom" aria-label="Увеличить портрет" data-picture="' + e.id + '">' +
    art(e) + icon('expand') + '</button>';
}

function person(id, tab) {
  if (!Object.hasOwn(db,id) || !eligible(db[id])) {
    root.innerHTML = empty('Карточка недоступна с текущими фильтрами.') + '<a href="#home">К Атласу →</a>';
    return;
  }
  const e = db[id];
  recordVisit('person/' + id);
  const relatedFacts = articleFacts(e);
  const stories = availableStories();
  const {role,lead} = articleIntro(e,relatedFacts,stories);
  const links = articleLinks(e);
  const names = S.safe || S.scope !== 'all' ? [] : [...new Set([e.name,e.s,...e.alt].filter(n =>
    n && n !== nameOf(e) && !window.FORMS?.[id]?.includes(n)))];
  const details = (plateNotes[id] || []).filter(([c]) => visible(chap[c])).map(([c,p,text,ids]) =>
    '<p>' + articleText(text,{ids:ids.split(' '),self:id,chapter:c}) + ' ' + citation([c,p]) + '</p>').join('');
  const tree = ['Боги','Великаны','Герои','Существа'].includes(e.kind)
    ? '<a class="articleMap" href="#tree/great/' + id + '">' + icon('tree') + 'Показать на древе' + icon('right') + '</a>'
    : worldPoints[id] && plateAllowed(e)
      ? '<a class="articleMap" href="#tree/worlds/' + id + '">' + icon('compass') + 'На карте миров' + icon('right') + '</a>' : '';
  const notes = (names.length ? '<p>Другие имена · ' + esc(names.join(' · ')) + '</p>' : '') +
    (mnemonics[id] && !S.safe && S.scope === 'all' ? '<blockquote>' + esc(mnemonics[id]) + '</blockquote>' : '') + details;
  const more = articleDetails('Подробности', notes) +
    articleDetails('Различия в пересказах', differences(id)) +
    articleDetails('Старшая Эдда', edda(id)) +
    articleDetails('Источники связей', links.proof) +
    articleDetails('Главы и отрывки', articleChapters(e,relatedFacts), 'articleSources');
  root.innerHTML = '<article class="profile readerArticle"><aside><div class="articleImage">' +
    articlePortrait(e) + '</div><div class="articleTitle"><div class="row spread">' +
    (S.safe ? '' : '<small class="over">' + esc(e.kind) + '</small>') + star('stars',id,'Избранное · ' + nameOf(e)) +
    '</div><h1>' + esc(nameOf(e)) + '</h1><p>' + role + '</p></div></aside><div>' +
    (lead ? '<p class="lead">' + lead + '</p>' : '') +
    articleSection('Ближайшие связи',links.close,'articleRelations') + tree +
    articleSection('Предметы и спутники',links.things,'articleThings') +
    articleSection('Истории',articleStories(e,stories),'articleStories') +
    articleSection('Не перепутай',articlePairs(id),'articlePairs') + more + '</div></article>';

  const strip = $('.articleStories');
  if (strip) strip.onclick = event => {
    const link = event.target.closest('a');
    if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const ids = [...strip.children].map(a => a.hash.split('/')[1]);
    atlasNav.visit(link.hash, {storyCollection:{ids,depth:1}},link);
  };
  if (tab && history.state?.scroll == null) {
    const target = ['books','refs'].includes(tab) ? $('#articleSources') :
      tab === 'stories' ? $('#articleStories') || $('#articleSources') :
      ['family','links'].includes(tab) ? $('#articleRelations') || $('.articleMap') || $('#articleThings') : null;
    if (target?.matches('details')) target.open = true;
    if (tab === 'links' && $('#otherLinks')) $('#otherLinks').open = true;
    if (target) requestAnimationFrame(() => { if (target.isConnected) target.scrollIntoView(); });
  }
}
