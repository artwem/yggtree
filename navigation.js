'use strict';
// A page owns its scroll and controls. A layer gets a separate entry over that page.
// Render callbacks only read the current entry, including on Back, Forward and reload.
window.atlasNav = (() => {
  const tabs = new Map(), screens = new Map(), layers = new Map();
  const menu = {home: 'Атлас', tree: 'Древо', events: 'События', more: 'Ещё'};
  const titles = {people:'Каталог', gallery:'Галерея', person:'Карточка', books:'Мои книги',
    facts:'Факты и источники', study:'Проверить себя', settings:'Настройки', saved:'Избранное'};
  const controls = 'a, button, summary, input, select, textarea, [tabindex]';
  let pageKey, revision = 0, loaded = false, timer, lastY = 0;
  function canonical(hash) {
    const route = ('#' + hash.replace(/^#/, '')).replace(/\/+$/, '');
    if (route === '#') return '#home';
    if (route === '#tree/time' || route === '#events/timeline' || route === '#books/timeline') return '#books';
    if (route === '#facts/pairs') return '#people/pairs';
    if (route === '#facts/atlas') return '#people/hints';
    return route.replace(/^#tree\/(family|close|graph|branches)(?=\/|$)/, '#tree/great');
  }
  function routeInfo(route = location.hash) {
    const [page, id, extra] = route.slice(1).split('/');
    const config = screens.get(page) || {};
    const worlds = page === 'tree' && id === 'worlds';
    const section = config.section || (worlds || ['person','people','gallery'].includes(page) ? 'home'
      : Object.hasOwn(menu, page) ? page : 'more');
    const nested = route !== '#' + section && route !== '#tree/great';
    const parent = config.parent || (page === 'books' && /^[gs]\d+$/.test(id) ? '#books/' + id[0] : worlds ? '#people/worlds' : id && ['books','study','facts','gallery'].includes(page)
      ? '#' + page : '#' + section);
    const title = config.title || (worlds ? 'Карта миров' : page === 'saved' && id === 'history' ? 'История'
      : Object.hasOwn(titles, page) ? titles[page] : menu[section]);
    return {page, id, extra, section, nested, title, parent, draw:config.draw};
  }
  function patch(data) {
    history.replaceState({...history.state, ...data}, '');
    if (loaded && !history.state.layer) saveTab();
  }
  function updateLayer(data) {
    const layer = history.state?.layer;
    if (layer) patch({layer:{...layer, data:{...layer.data, ...data}}});
  }
  function focusKey(host, active) {
    if (!active || !host.contains(active)) return;
    return {index:[...host.querySelectorAll(controls)].indexOf(active), id:active.id,
      href:active.getAttribute('href')};
  }
  function refocus(host, key) {
    if (!key) return;
    const items = [...host.querySelectorAll(controls)];
    let target = items[key.index];
    if (key.id) target = items.find(el => el.id === key.id);
    else if (key.href && target?.getAttribute('href') !== key.href)
      target = items.find(el => el.getAttribute('href') === key.href);
    target?.focus({preventScroll:true});
  }
  function remember(opener = document.activeElement) {
    if (root.dataset.route !== location.hash) return;
    const dialog = $('#sheet[open], #viewer[open]');
    if (dialog && history.state?.layer) {
      updateLayer({scroll:dialog.scrollTop, focus:focusKey(dialog, opener), ...dialog.snapshot?.()});
      return;
    }
    $('#greatTree')?.remember?.();
    const active = opener?.closest('#masthead') ? $('#masthead') : root;
    patch({
      scroll:scrollY, filter:treeFilter(),
      limits:[...root.querySelectorAll('.searchGroup')].map(d => d.limit),
      opened:[...root.querySelectorAll('details')].map(d => d.open),
      map:$('.mapFrame')?.snapshot(),
      strips:[...root.querySelectorAll('.portraits, .articleStories, [data-strip]')].map(el => el.scrollLeft),
      focus:focusKey(active, opener), focusHeader:active !== root,
    });
  }
  function restore(state) {
    if (state.filter === treeFilter()) {
      root.querySelectorAll('details').forEach((el,i) => {
        if (state.opened?.[i] != null) el.open = state.opened[i];
      });
      for (const btn of root.querySelectorAll('.toggleGroups'))
        if (!btn.parentElement.parentElement.querySelector('details:not([open])')) btn.textContent = 'Свернуть все';
      root.querySelectorAll('.portraits, .articleStories, [data-strip]').forEach((el,i) => el.scrollLeft = state.strips?.[i] || 0);
      if (!$('dialog[open]')) refocus(state.focusHeader ? $('#masthead') : root, state.focus);
    }
    if (state.scroll != null) window.scrollTo(0, state.scroll);
  }
  function saveTab() {
    const {layer, immersive, ...state} = history.state;
    tabs.set(routeInfo().section, {route:location.hash, state});
  }
  function visit(hash, data = {}, opener = document.activeElement) {
    const route = canonical(hash);
    remember(opener);
    if (!history.state.layer) saveTab();
    history.pushState({...legacyOptions(hash), ...data, ready:true, internal:true, pageKey:makeKey()}, '', route);
    window.scrollTo(0, 0);
    return render();
  }
  function switchTab(section) {
    const previous = section !== routeInfo().section && tabs.get(section);
    if (previous) return visit(previous.route, previous.state);
    if (location.hash === '#' + section && !history.state.layer) {
      history.replaceState({ready:true, internal:history.state.internal, pageKey:makeKey()}, '');
      window.scrollTo(0, 0);
      return render();
    }
    return visit('#' + section);
  }
  function back() {
    if (history.state?.internal) history.back();
    else {
      history.replaceState({ready:true, pageKey:makeKey()}, '', routeInfo().parent);
      window.scrollTo(0, 0);
      render();
    }
  }
  function closeLayers() {
    if ($('dialog #toast')) document.body.append($('#toast'));
    $('#sheet')?.remove();
    const viewer = $('#viewer');
    if (viewer.open) viewer.close();
    viewer.replaceChildren();
    viewer.snapshot = null;
  }
  async function displayLayer() {
    const layer = history.state.layer;
    if (!layer) return;
    const draw = layers.get(layer.type);
    if (draw) await draw(layer.data);
    if (history.state.layer !== layer) return;
    const dialog = $('#sheet[open], #viewer[open]') || sheet('Материал недоступен',
      '<p>Проверьте выбранные книги и прочитанные главы.</p>');
    if (layer.data.scroll != null) dialog.scrollTop = layer.data.scroll;
    refocus(dialog, layer.data.focus);
  }
  function open(type, data = {}, opener) {
    remember(opener);
    history.pushState({...history.state, internal:true, layer:{type,data}}, '');
    closeLayers();
    return displayLayer();
  }
  function immerse() {
    if (history.state.immersive) return back();
    remember();
    history.pushState({...history.state, internal:true, immersive:true}, '');
    visuals.immersive(true);
  }
  function header(info) {
    const {nested, page, id, title, parent, section} = info;
    $('#masthead').classList.remove('receded');
    $('.brand').hidden = nested;
    $('#pageBack').hidden = $('#pageTitle').hidden = !nested;
    $('#pageBack').href = parent;
    $('#pageBack').setAttribute('aria-label', history.state.internal ? 'Назад' : 'К разделу «' + routeInfo(parent).title + '»');
    $('#pageTitle').textContent = title;
    $('#nav').innerHTML = Object.entries(menu).map(([k, label]) =>
      '<a draggable="false" href="#' + k + '"' + (k === section ? ' aria-current="page"' : '') + '>' +
      icon(({home:'compass',events:'hourglass'})[k] || k) + label + '</a>').join('');
    document.title = title + ' · YGGTREE';
    document.body.classList.toggle('reading', page === 'person' || !!id && ['events','books'].includes(page));
  }
  async function render() {
    const run = ++revision;
    loaded = false;
    clearTimeout(timer);
    closeLayers();
    pageKey = history.state.pageKey;
    root.dataset.route = location.hash;
    const info = routeInfo();
    header(info);
    const scope = $('#scope');
    if (scope) {
      $('#sourceBar').append(scope);
      scope.value = S.scope;
    }
    root.className = 'wrap';
    root.replaceChildren();
    root.onclick = null;
    const {page, id, extra} = info;
    await (info.draw || drawPage)(id, extra, page);
    if (run !== revision) return;
    if (scope) $('#sourceSetting, .searchRow:not(:has([data-global-search]))')?.append(scope);
    visuals.screen(page, id, extra);
    $('#discover').hidden = !!root.querySelector('#query, [data-global-search]');
    $('#savedLink').hidden = page === 'saved' && id !== 'history';
    if ($('#results')?.pending) await $('#results').pending;
    if (history.state.scroll && (document.readyState !== 'complete' || document.fonts.status !== 'loaded')) {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(resolve));
    }
    if (run !== revision) return;
    restore(history.state);
    lastY = scrollY;
    loaded = true;
    if (!history.state.layer) saveTab();
    await displayLayer();
  }
  function makeKey() {
    return Date.now() + '-' + Math.random();
  }
  function legacyOptions(hash) {
    const mode = hash.match(/^#?tree\/(branches|graph)(?:\/|$)/)?.[1];
    return mode ? {legacyTreeMode:mode} : {};
  }
  function normalize(internal) {
    const state = history.state || {internal};
    const route = canonical(location.hash);
    history.replaceState({...legacyOptions(location.hash), ...state, ready:true, pageKey:state.pageKey || makeKey()}, '', route);
  }
  function pop() {
    clearTimeout(timer);
    if (!history.state?.pageKey) normalize(true);
    if (history.state.pageKey !== pageKey || root.dataset.route !== location.hash || location.hash.startsWith('#saved') ||
        history.state.filter !== treeFilter()) {
      if (history.state.scroll == null) window.scrollTo(0, 0);
      return render();
    }
    closeLayers();
    restore(history.state);
    visuals.immersive(!!history.state.immersive);
    displayLayer();
  }
  function click(event) {
    const a = event.target.closest('a[href^="#"]');
    if (!a || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        a.target || a.hasAttribute('download')) return;
    event.preventDefault();
    if (a.id === 'pageBack') return back();
    if (a.closest('#nav')) return switchTab(a.hash.slice(1));
    if (a.matches('.relGroup a, .worldGroup a[href^="#person/"], .atlasSection a[href^="#person/"], .roleInfo a[href^="#person/"], [data-preview]')) {
      const context = a.closest('.relGroup, .worldGroup')?.querySelector('h3, summary')?.firstChild?.textContent;
      return preview(a.hash.split('/')[1], context || '', a);
    }
    if (a.hash === location.hash && history.state.layer) return back();
    const data = {};
    if (a.hash.startsWith('#person/')) data.query = history.state.query;
    visit(a.hash, data, a);
  }
  function start() {
    history.scrollRestoration = 'manual';
    normalize(false);
    enableTabTaps($('#nav'));
    document.addEventListener('click', click);
    addEventListener('popstate', pop);
    addEventListener('hashchange', () => {
      if (root.dataset.route !== location.hash) pop();
    });
    addEventListener('scroll', () => {
      if (!loaded || root.dataset.route !== location.hash || $('dialog[open]')) return;
      if (Math.abs(scrollY-lastY) > 5 || scrollY < 10) {
        $('#masthead').classList.toggle('receded', scrollY > 90 && scrollY > lastY);
        lastY = scrollY;
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (loaded && !history.state.layer) patch({scroll:scrollY});
      }, 100);
    }, {passive:true});
    addEventListener('pagehide', () => { if (loaded) remember(); });
    return render();
  }
  return {start, render, visit, open, patch, back, immerse, updateLayer, remember, routeInfo, canonical,
    screen:(name, draw, options) => screens.set(name, {...options, draw}),
    layer:(type, draw) => layers.set(type, draw)};
})();
