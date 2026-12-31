'use strict';
// A layer renderer builds content only. atlasNav.open owns the history transition.
function sheet(title, html) {
  const dialog = document.createElement('dialog');
  dialog.id = 'sheet';
  dialog.setAttribute('aria-label', title);
  dialog.innerHTML = '<div class="row spread grip"><b>' + esc(title) +
    '</b><button type="button" class="iconAction" aria-label="Закрыть">✕</button></div>' + html;
  document.body.append(dialog);
  dialog.querySelector('button').onclick = atlasNav.back;
  dialog.oncancel = e => { e.preventDefault(); atlasNav.back(); };
  dialog.onkeydown = e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      atlasNav.back();
    }
  };
  dialog.onclick = e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom)
      atlasNav.back();
  };
  let start;
  dialog.ontouchstart = e => {
    start = dialog.scrollTop <= 0 && e.touches.length === 1 ? e.touches[0] : null;
  };
  dialog.ontouchcancel = () => { start = null; };
  dialog.ontouchend = e => {
    const point = e.changedTouches[0];
    if (!start || e.touches.length || dialog.scrollTop > 0) return;
    const dy = point.clientY - start.clientY;
    if (dy > 70 && dy > Math.abs(point.clientX - start.clientX)) atlasNav.back();
    start = null;
  };
  dialog.showModal();
  return dialog;
}

function openSearch(opener = document.activeElement) {
  return atlasNav.open('search', {value:''}, opener);
}
async function drawSearch(saved) {
  const dialog = sheet('Поиск по атласу',
    '<label class="find row">' + icon('search') +
    '<input type="search" maxlength="160" placeholder="Имя, признак или фраза" aria-label="Поиск по атласу" autocomplete="off"></label>' +
    '<label class="row">Источник<select aria-label="Источник поиска"><option value="all">Все книги</option>' +
    '<option value="g">Гейман</option><option value="s">Светланов</option></select></label><section></section>');
  const scope = dialog.querySelector('select');
  scope.value = S.scope;
  scope.onchange = () => {
    setScope(scope.value);
    atlasNav.updateLayer({scroll:0, limits:null, opened:null, focus:null});
    render();
  };
  const input = dialog.querySelector('input');
  const out = dialog.querySelector('section');
  dialog.snapshot = () => {
    const groups = [...out.querySelectorAll('.searchGroup')];
    return {value:input.value, limits:groups.map(g => g.limit), opened:groups.map(g => g.open)};
  };
  input.onkeydown = e => {
    if (e.key === 'Enter' && !e.isComposing) {
      recentQueries(input.value);
      out.querySelector('a')?.focus();
    }
  };
  input.oninput = () => {
    dialog.scrollTop = 0;
    atlasNav.updateLayer({value:input.value, limits:null, opened:null, focus:null, scroll:0});
    searchAtlas(out, input.value);
  };
  dialog.addEventListener('click', e => {
    if (e.target.closest('a')) recentQueries(input.value);
    if (e.target.matches('[data-clue]')) {
      input.value = e.target.textContent;
      input.oninput();
      input.focus();
    }
  });
  input.value = saved.value;
  input.focus({preventScroll:true});
  const ready = searchAtlas(out, saved.value, saved.limits);
  const request = out.request;
  await ready;
  if (!dialog.isConnected || out.request !== request) return;
  out.querySelectorAll('.searchGroup').forEach((g, i) => g.open = saved.opened?.[i] ?? true);
}

function preview(id, context, opener) {
  const layer = history.state?.layer;
  const previous = layer?.type === 'preview' ? layer.data.id : null;
  const label = opener?.closest('.articleLinks a')?.querySelector('small')?.textContent || context;
  return atlasNav.open('preview', {id, previous, context:label, filter:treeFilter()}, opener);
}
function drawPreview({id, previous, context, filter}) {
  const e = db[id];
  if (!Object.hasOwn(db,id) || !eligible(e)) return;
  const {role,lead} = articleIntro(e);
  const back = previous && eligible(db[previous]) && filter === treeFilter();
  const from = !back && $('.profile h1, #worldInfo h2')?.textContent;
  const label = [from,filter === treeFilter() && context].filter(Boolean).join(' · ');
  const dialog = sheet('Краткая справка', '<div class="preview">' +
    (back ? '<button class="row" data-previous>' + icon('back') + esc(nameOf(db[previous])) + '</button>' : '') +
    art(e) + (label ? '<small>' + esc(label) + '</small>' : '') +
    '<h2>' + esc(nameOf(e)) + '</h2><p>' + role + '</p>' + (lead ? '<p>' + lead + '</p>' : '') +
    '<a class="btn primary" href="#person/' + esc(id) + '">Полная карточка</a></div>');
  if (back) dialog.querySelector('[data-previous]').onclick = atlasNav.back;
}

function notify(text, options = {}) {
  const bar = $('#toast');
  const host = $('dialog[open]') || document.body;
  if (bar.parentElement !== host) host.append(bar);
  bar.onfocusout = null;
  clearTimeout(notify.t);
  bar.replaceChildren(document.createTextNode(text));
  function action(label, callback) {
    const button = document.createElement('button');
    button.className = 'btn';
    button.textContent = label;
    button.onclick = () => {
      clearTimeout(notify.t);
      bar.replaceChildren();
      callback?.();
    };
    bar.append(button);
  }
  if (options.action) action(options.label || 'Отменить', options.action);
  if (options.persistent) action('Закрыть');
  else notify.t = setTimeout(() => {
    if (bar.matches(':focus-within')) bar.onfocusout = () => {
      bar.onfocusout = null;
      bar.replaceChildren();
    };
    else bar.replaceChildren();
  }, options.action ? 10000 : 3000);
}
function syncStars(list, id, clicked) {
  const on = S[list].includes(id);
  for (const item of document.querySelectorAll('[data-list]')) {
    if (item.dataset.list !== list || item.dataset.id !== id) continue;
    item.classList.toggle('on', on);
    item.classList.toggle('added', on && item === clicked);
    item.setAttribute('aria-pressed', String(on));
  }
}
function offerUndo(list, id, index, at) {
  const owner = S;
  notify('Удалено из избранного', {action() {
    if (S !== owner || S[list].includes(id)) return;
    S[list].splice(index, 0, id);
    if (at != null) S.savedAt[list + ':' + id] = at;
    save();
    syncStars(list, id);
    if (['saved','books'].includes(atlasNav.routeInfo().page)) render();
  }});
}
atlasNav.layer('search', drawSearch);
atlasNav.layer('preview', drawPreview);
