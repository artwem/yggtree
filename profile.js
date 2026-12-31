'use strict';

// The storage key and backup envelope stay compatible with version 1.
// Book text and downloaded artwork live outside this object.
const profile = (() => {
  const favorites = ['stars', 'factStars', 'bookmarks', 'sceneStars', 'eventStars'];
  const id = /^[a-z0-9_-]+$/;
  const patterns = {
    read: /^[gs]\d+$/, recent: id, stars: id, factStars: /^[gs]\d+-\d+$/,
    bookmarks: /^[gs]\d+:[1-9]\d*$/, sceneStars: /^(?:[gs]\d+|art-[a-z0-9_-]+)$/,
    eventStars: id,
    trail: /^(?:(?:person|tree\/worlds|events)\/[a-z0-9_-]+|books\/[gs]\d+(?:\/[1-9]\d*)?)$/,
  };
  const object = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const count = x => Number.isSafeInteger(x) && x >= 0;
  function check(ok) {
    if (!ok) throw Error('Некорректная копия YGGTREE');
  }
  function validateStudy(s) {
    check(object(s));
    for (const k of ['cards', 'days', 'confusion', 'routes', 'modes'])
      if (k in s) check(object(s[k]));
    for (const r of Object.values(s.cards || {})) {
      check(object(r) && count(r.stage) && r.stage <= 7 && Number.isFinite(r.due) &&
        count(r.tries) && count(r.hits) && r.hits <= r.tries);
      if ('history' in r) check(Array.isArray(r.history) && r.history.every(row =>
        Array.isArray(row) && Number.isInteger(row[0]) && count(row[1]) && row[1] <= 3 &&
        (row.length === 2 || typeof row[2] === 'boolean')));
    }
    if ('daily' in s) check(object(s.daily) && Number.isInteger(s.daily.day) &&
      Array.isArray(s.daily.keys) && s.daily.keys.every(k => typeof k === 'string'));
    for (const k of ['days', 'confusion'])
      check(Object.values(s[k] || {}).every(count));
  }
  function validate(data, partial) {
    check(object(data) && ['all', 's', 'g'].includes(data.scope) && [0, 1, 2].includes(data.safe) &&
      ['dark', 'auto', 'light'].includes(data.theme));
    for (const [k, pattern] of Object.entries(patterns)) {
      if (!(k in data) && (partial || !['read', 'recent', 'stars', 'factStars'].includes(k))) continue;
      check(Array.isArray(data[k]) && data[k].every(x => typeof x === 'string' && pattern.test(x)));
    }
    for (const k of ['positions', 'appearance', 'savedAt', 'visitedAt'])
      if (k in data) check(object(data[k]));
    for (const [book, pos] of Object.entries(data.positions || {}))
      check(['s', 'g'].includes(book) && Array.isArray(pos) && typeof pos[0] === 'string' &&
        patterns.read.test(pos[0]) && pos[0][0] === book && count(pos[1]) && pos[1] > 0);
    for (const k of ['savedAt', 'visitedAt'])
      check(Object.values(data[k] || {}).every(at => count(at) && at <= 8640000000000000));
    if ('chooseReadingMode' in data) check(typeof data.chooseReadingMode === 'boolean');
    if ('layout' in data) check(['cards', 'gallery', 'list'].includes(data.layout));
    validateStudy(data.study);
  }

  function migrate(data, fromBackup = false) {
    if (data != null) check(object(data));
    const state = {
      scope: 'all', safe: 0, theme: 'auto', study: {}, appearance: {}, layout: 'gallery',
      chooseReadingMode: data == null, ...data,
    };
    validate(fromBackup ? data : state, !fromBackup);
    if (state.layout === 'cards') state.layout = 'gallery';
    if (state.safe === 1) {
      state.safe = 2;
      state.protectionNotice = true;
    }
    if (state.safe) state.chooseReadingMode = false;
    for (const k of Object.keys(patterns)) {
      const values = state[k] ?? (k === 'trail' ? state.recent.map(id => 'person/' + id) : []);
      state[k] = [...new Set(values)];
    }
    state.visitedAt = {};
    state.savedAt = {};
    for (const route of state.trail)
      if (data?.visitedAt?.[route] != null) state.visitedAt[route] = data.visitedAt[route];
    for (const list of favorites) for (const id of state[list]) {
      const key = list + ':' + id;
      if (data?.savedAt?.[key] != null) state.savedAt[key] = data.savedAt[key];
    }
    return state;
  }
  function restore(backup) {
    check(backup?.yggtree === 1);
    return migrate(backup.data, true);
  }

  function toggleFavorite(state, list, id, at = Date.now()) {
    check(favorites.includes(list) && patterns[list].test(id));
    const key = list + ':' + id;
    const i = state[list].indexOf(id);
    if (i < 0) {
      state[list].push(id);
      if (at != null) state.savedAt[key] = at;
    } else {
      state[list].splice(i, 1);
      delete state.savedAt[key];
    }
    return i < 0;
  }
  function saved(state) {
    return favorites.flatMap(list => state[list].map(id =>
      ({ list, id, at: state.savedAt[list + ':' + id] ?? null })))
      .sort((a, b) => (b.at ?? -1) - (a.at ?? -1));
  }
  // Visiting a different paragraph of the same chapter moves its existing row.
  function visitKey(route) {
    return route.startsWith('books/') ? route.split('/').slice(0, 2).join('/') : route;
  }
  function visits(state) {
    const seen = new Set();
    return state.trail.filter(route => {
      const key = visitKey(route);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map(route => ({ route, at: state.visitedAt[route] ?? null }));
  }
  function visit(state, route, at = Date.now()) {
    check(patterns.trail.test(route));
    const key = visitKey(route);
    const trail = state.trail.filter(x => visitKey(x) !== key);
    state.trail = [route, ...trail.slice(0, 99)];
    for (const old of Object.keys(state.visitedAt))
      if (!state.trail.includes(old)) delete state.visitedAt[old];
    state.visitedAt[route] = at;
    if (route.startsWith('person/')) {
      const id = route.slice(7);
      state.recent = [id, ...state.recent.filter(x => x !== id)].slice(0, 12);
    }
  }
  return { migrate, restore, toggleFavorite, saved, visit, visits, favorites };
})();
