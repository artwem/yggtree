'use strict';

function fact(f) {
  return '<article class="panel sourceFact"><div class="row spread"><a href="#books/' + f.c.id + '">' +
    source(f.c) + ' · ' + esc(f.c.title) + '</a>' + star('factStars',f.key,'Избранное · факт') +
    '</div><p>' + articleText(f.text,{chapter:f.c.id}) + '</p>' + chapterEvent(f.c,Number(f.key.split('-')[1])) +
    '<div class="row spread"><a href="#books/' + f.c.id + '/' + f.p + '">Перейти к отрывку · § ' +
    f.p + '</a><a href="#facts/' + f.key + '" aria-label="Постоянная ссылка на факт">' + icon('link') + '</a></div></article>';
}

function factExtras() {
  const versions = Object.keys(retellings).filter(id => eligible(db[id]))
    .sort((a,b) => nameOf(db[a]).localeCompare(nameOf(db[b]),'ru'))
    .map(id => {
      const text = differences(id);
      return text ? '<section><h3><a href="#person/' + id + '">' + esc(nameOf(db[id])) +
        '</a></h3>' + text + '</section>' : '';
    }).join('');
  const notes = Object.entries(plateNotes).map(([id,rows]) => {
    if (!eligible(db[id])) return '';
    const html = rows.filter(([c]) => visible(chap[c])).map(([c,p,text,ids]) =>
      '<p>' + articleText(text,{ids:ids.split(' '),chapter:c}) + ' ' + citation([c,p]) + '</p>').join('');
    return html ? '<section><h3><a href="#person/' + id + '">' + esc(nameOf(db[id])) + '</a></h3>' + html + '</section>' : '';
  }).join('');
  const extra = (!S.safe && S.scope === 'all' ? '<a class="articleMap" href="#facts/edda">Старшая Эдда' +
    icon('right') + '</a>' : '') + articleDetails('Различия в пересказах',versions) +
    articleDetails('Предметы и их свойства', notes);
  return extra ? '<div class="sourceExtras">' + extra + '</div>' : '';
}

function facts(id) {
  const items = allFacts();
  if (id) {
    const one = items.find(f => f.key === id);
    const stanza = id === 'edda' && edda();
    root.innerHTML = one ? '<div class="sourceSingle">' + fact(one) + '</div>' :
      stanza ? '<div class="sourceSingle"><h1>Старшая Эдда</h1>' + stanza + '</div>' :
      empty(id === 'edda' ? '«Старшая Эдда» доступна при выборе обеих книг без защиты от спойлеров.' :
        'Факт не найден или недоступен с текущими фильтрами.') + '<a href="#facts">К фактам и источникам →</a>';
    return;
  }
  const filters = {
    'Один':'g11 g18 s2 s7 s10',
    'Локи и его дети':'g16 g40 s8 s21',
    'Приключения Тора':'g17 g19 g32 s13 s14 s15 s16 s17 s18 s20',
    'Сокровища':'g12 g23 s9 s12 s35 s37',
    'Герои':'s24 s26 s27 s28 s29 s30 s31 s32 s34 s35 s36 s37 s38 s39 s40 s41 s42 s43 s45 s46 s47',
    'Рагнарёк':'g44 s22',
  };
  const collections = Object.entries(filters).filter(([,ids]) => items.some(f => ids.split(' ').includes(f.c.id)));
  const chapters = [...new Set(items.map(f => f.c))];
  root.innerHTML = '<h1>Факты и источники</h1>' + factExtras() + (!items.length ?
    empty('Нет фактов по доступным главам.') + '<a href="#books">Выбрать главы →</a>' :
    '<div class="factFilters"><label class="find row">' + icon('search') +
    '<input type="search" id="factQuery" placeholder="Поиск по фактам" aria-label="Поиск по фактам"></label>' +
    '<select id="topic" aria-label="Глава или подборка"><option value="">Все главы</option>' +
    (collections.length ? '<optgroup label="Подборки">' + collections.map(([title,ids]) =>
      '<option value="' + ids + '">' + esc(title) + '</option>').join('') + '</optgroup>' : '') +
    '<optgroup label="Главы">' + chapters.map(c => '<option value="' + c.id + '">' +
      source(c) + ' · ' + esc(c.title) + '</option>').join('') + '</optgroup></select></div>' +
    '<small id="found" role="status"></small><div class="duo" id="cards"></div>' +
    '<button class="btn" hidden id="loadFacts">Ещё факты ↓</button>');
  if (!items.length) return;
  const topic = $('#topic'), query = $('#factQuery'), more = $('#loadFacts');
  const saved = history.state?.facts;
  if (saved?.filter === treeFilter()) {
    topic.value = saved.topic;
    if (topic.selectedIndex < 0) topic.value = '';
    query.value = saved.query;
  }
  function show(limit = 24) {
    const ids = topic.value.split(' ');
    const term = norm(query.value);
    const list = items.filter(f => (!topic.value || ids.includes(f.c.id)) &&
      (!term || norm(f.text + ' ' + f.c.title + ' ' + source(f.c)).includes(term)));
    $('#found').textContent = 'Найдено фактов · ' + list.length;
    $('#cards').innerHTML = list.slice(0,limit).map(fact).join('') || empty('Совпадений нет. Измените запрос или выберите другую главу.');
    more.hidden = limit >= list.length;
    atlasNav.patch({facts:{filter:treeFilter(),topic:topic.value,query:query.value,limit}});
    more.onclick = () => show(limit + 24);
  }
  query.oninput = topic.onchange = () => show();
  show(saved?.filter === treeFilter() ? saved.limit : 24);
}
