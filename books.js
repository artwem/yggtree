function protectionControl(compact = false) {
  const control = `<label class="bk-protection"><input type="checkbox" name="safe" role="switch" ${S.safe ? 'checked' : ''}>
    Защита от спойлеров</label>`;
  return compact ? control : control + `<p class="muted">При включённой защите доступны только отмеченные главы. В Великом древе после предупреждения видны все связи выбранных книг.</p>`;
}

function bindProtection(panel, redraw) {
  const input = panel.querySelector('[name=safe]');
  input.onchange = () => {
    setProtection(input.checked ? 2 : 0);
    redraw();
    panel.querySelector('[name=safe]')?.focus({preventScroll:true});
  };
}

function readingHint() {
  return S.safe && !CHAPTERS.some(c => visible(c)) ?
    '<p role="status">Выберите книгу и отметьте прочитанные главы, чтобы открыть истории и карточки.</p>' : '';
}

// Personal EPUBs stay on-device. Only the two indexed editions have stable paragraph IDs.
(() => {
  const authors = { g: 'Нил Гейман', s: 'Юрий Светланов' };
  const titles = { g: 'Скандинавские боги', s: 'Скандинавские сказания о богах и героях' };
  const groups = { s2: 'Сказания о богах', s24: 'Вольсунги', s34: 'Сигурд', s45: 'Велунд', s48: 'О книге' };
  const chapters = new Map(CHAPTERS.map((c) => [c.id, c]));
  const editions = Object.keys(BOOK_EDITIONS);
  const local = {};
  const norm = (value) => value.toLowerCase().replaceAll('ё', 'е');
  let query = '',
    limit = 24;
  const downloaded = (book) => !!local[book];
  const read = (c) => S.read.includes(c.id);
  const inScope = c => S.scope === 'all' || S.scope === c.book;
  const visible = c => inScope(c) && (!S.safe || read(c));

  // These SHA-256 verified ZIP archives have a regular central directory, no ZIP comment.
  // Read only the indexed XHTML files. Nothing from the archive is inserted as markup.
  async function unpack(file) {
    if (!window.crypto?.subtle || !window.DecompressionStream)
      throw Error('Для импорта нужен современный браузер с HTTPS или localhost.');
    if (file.size > 2000000) throw Error('Этот файл крупнее обоих поддерживаемых изданий.');
    const bytes = await file.arrayBuffer();
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    const hash = Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('');
    const book = editions.find((k) => BOOK_EDITIONS[k].hash === hash);
    if (!book)
      throw Error(
        'Другое издание. Для точных ссылок нужен исходный EPUB Геймана или Светланова без изменений.',
      );
    const { first, last } = BOOK_EDITIONS[book];
    const view = new DataView(bytes);
    const u16 = (i) => view.getUint16(i, true),
      u32 = (i) => view.getUint32(i, true);
    const entries = new Map(),
      decoder = new TextDecoder();
    let pos = u32(bytes.byteLength - 6);
    while (u32(pos) === 0x02014b50) {
      const len = u16(pos + 28),
        header = u32(pos + 42);
      const start = header + 30 + u16(header + 26) + u16(header + 28);
      entries.set(decoder.decode(new Uint8Array(bytes, pos + 46, len)), {
        start,
        size: u32(pos + 20),
        method: u16(pos + 10),
      });
      pos += 46 + len + u16(pos + 30) + u16(pos + 32);
    }
    const result = {};
    let id;
    for (let n = first; n <= last; n++) {
      const { start, size, method } = entries.get('OPS/ch1-' + n + '.xhtml');
      let stream = new Blob([bytes.slice(start, start + size)]).stream();
      if (method === 8) stream = stream.pipeThrough(new DecompressionStream('deflate-raw'));
      const doc = new DOMParser().parseFromString(await new Response(stream).text(), 'application/xml');
      for (const el of doc.getElementsByTagName('*')) {
        const anchor = el.getAttribute('id');
        if (anchor?.startsWith('id') && chapters.has(book + anchor.slice(2))) {
          id = book + anchor.slice(2);
          result[id] = [];
        }
        if (id && el.localName === 'p') {
          const text = el.textContent.replace(/\s+/gu, ' ').trim();
          if (text) result[id].push(text);
        }
      }
    }
    if (CHAPTERS.some((c) => c.book === book && !result[c.id]?.length))
      throw Error('Не удалось сопоставить главы издания с оглавлением.');
    return { book, result };
  }

  function cache(book, value) {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('yggtree-library', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('books');
      req.onerror = req.onblocked = () => reject(Error('Хранилище недоступно'));
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('books', value === undefined ? 'readonly' : 'readwrite');
        const store = tx.objectStore('books'),
          key = BOOK_EDITIONS[book].hash;
        const op =
          value === undefined ? store.get(key) : value === null ? store.delete(key) : store.put(value, key);
        tx.oncomplete = () => resolve(op.result);
        tx.onabort = () => reject(tx.error);
        db.close();
      };
    });
  }
  let ready = false;
  const restored = Promise.all(
    editions.map(async (b) => {
      try {
        local[b] = await cache(b);
      } catch {
        /* Optional, works in memory too. */
      }
    }),
  ).then(() => {
    ready = true;
  });

  const button = (label, action, cls = 'btn') =>
    `<button class="${cls}" data-book-action="${action}">${label}</button>`;
  const link = (c, p, label, cls = 'bk-link') =>
    `<a class="${cls}" href="#books/${c.id}${p ? '/' + p : ''}">${label}</a>`;
  const markKey = (c, p) => c.id + ':' + p;
  const bookmark = (c, p) =>
    button(
      S.bookmarks.includes(markKey(c, p)) ? '★ Убрать закладку' : '☆ В закладки',
      'mark:' + markKey(c, p),
      'chip',
    );
  const upload = () =>
    '<label class="btn bk-import">Подключить электронную книгу<input type="file" accept=".epub,application/epub+zip"></label>';
  const chapterTitle = (c) => visible(c) ? esc(c.title)
    : 'Глава ' + (CHAPTERS.filter(t => t.book === c.book).indexOf(c) + 1);
  const source = (c) => authors[c.book] + ' · ' + chapterTitle(c);
  const readButton = (c) =>
    button(read(c) ? '✓ Прочитано' : 'Отметить прочитанной', 'read:' + c.id, read(c) ? 'chip active' : 'btn');

  function highlight(text, word, excerpt = false) {
    const ix = word ? norm(text).indexOf(word) : -1;
    if (ix === -1) return esc(text);
    const start = excerpt ? Math.max(0, ix - 52) : 0;
    const end = excerpt ? ix + word.length + 90 : text.length;
    return (
      (start ? '…' : '') +
      esc(text.slice(start, ix)) +
      '<mark>' +
      esc(text.slice(ix, ix + word.length)) +
      '</mark>' +
      esc(text.slice(ix + word.length, end)) +
      (end < text.length ? '…' : '')
    );
  }
  function matches(list, word) {
    const hits = [];
    for (const c of list) {
      const add = (text, p, type = "Главы") => {
        if (norm(text).includes(word)) hits.push([c, p, text, type]);
      };
      if (visible(c)) {
        add(c.title, 0);
        const rows = local[c.book]?.[c.id];
        if (rows) rows.forEach((v, i) => add(v, i + 1, 'Фрагменты EPUB'));
        add(c.summary, 0);
        for (const f of c.facts) add(f.text, f.p, 'Факты');
      }
    }
    return hits;
  }
  window.searchBooks = async (value) => {
    await restored;
    const word = norm(value.trim());
    return matches(CHAPTERS, word).map(([c, p, text, type]) => ({
      type, exact: norm(text) === word,
      render: () => !visible(c) ? '' : `<a class="bk-link" href="#books/${c.id}${p ? '/' + p : ''}"><small>${source(c)}${p ? ' · § ' + p : ''}</small>${highlight(text, word, true)}</a>`,
    }));
  };
  function bookShelf() {
    return '<h1>Мои книги</h1>' + protectionControl() + readingHint() +
      '<div class="bk-shelf">' + editions.map(book => {
        const items = CHAPTERS.filter(c => c.book === book);
        const last = S.read.slice().reverse().map(id => chapters.get(id)).find(c => c?.book === book);
        return `<a href="#books/${book}" class="bk-cover panel">
          <span class="bk-binding bk-${book}" aria-hidden="true">${icon('tree')}</span>
          <span><small>${authors[book]}</small><strong>${titles[book]}</strong>
          ${progress(items)}
          ${last && visible(last) ? '<small>Последняя отметка · ' + chapterTitle(last) + '</small>' : ''}
          ${inScope(items[0]) ? '' : '<small>Скрыто фильтром источника</small>'}</span></a>`;
      }).join('') + '</div>';
  }

  function progress(items) {
    const count = items.filter(read).length;
    return `<small>Прочитано ${count} из ${items.length}</small>
      <progress aria-label="Прочитано глав" value="${count}" max="${items.length}"></progress>`;
  }

  function catalog(list) {
    const word = norm(query.trim());
    if (word) {
      const hits = matches(list, word);
      return `<p class="muted" role="status">${hits.length ? 'Совпадений · ' + hits.length :
        'Совпадений нет. Попробуйте часть слова или проверьте отметки чтения.'}</p>` +
        hits.slice(0, limit).map(([c, p, text]) =>
          link(c, p, '<small>' + chapterTitle(c) + '</small>' + highlight(text, word, true)),
        ).join('') + (hits.length > limit ? button('Показать ещё', 'more') : '');
    }
    return list.map((c, i) => {
      const label = chapterTitle(c);
      return (groups[c.id] && visible(c) ? '<h3>' + groups[c.id] + '</h3>' : '') +
        `<div class="bk-entry">
          ${link(c, 0, visible(c) ? '<span>' + String(i + 1).padStart(2, '0') + '</span>' + label : label)}
          <button class="bk-tick" aria-pressed="${read(c)}" aria-label="Прочитано · ${label}"
            data-book-action="read:${c.id}">${read(c) ? '✓' : '○'}</button></div>`;
    }).join('');
  }

  function volume(book, list) {
    const [chapter, paragraph] = Array.isArray(S.positions?.[book]) ? S.positions[book] : [];
    const last = list.find(c => c.id === chapter && visible(c));
    const saved = S.bookmarks.map(key => key.split(':')).map(([id,p]) => [chapters.get(id), +p])
      .filter(([c,p]) => list.includes(c) && visible(c) && p > 0);
    return `<small>${authors[book]}</small><h1>${titles[book]}</h1>
      ${progress(list)}${protectionControl(true)}
      <div class="chips">${button('Отметить все', 'all:' + book, 'chip')}${button('Снять отметки', 'none:' + book, 'chip')}</div>
      ${last && local[book]?.[chapter]?.[paragraph - 1] ? link(last, paragraph, 'Продолжить чтение · ' + chapterTitle(last)) : ''}
      <div class="bk-file">
      ${downloaded(book) ? button('Отключить книгу', 'remove:' + book, 'btn') : upload()}
      <details><summary>Какой файл подойдёт?</summary><p class="muted">Отмечать главы можно без файла. Для поиска по полному тексту и чтения отрывков нужен исходный EPUB этого издания. Другие издания отличаются разбивкой на абзацы. Текст остаётся в этом браузере.</p></details>
      <div role="status" class="bk-notice"></div></div>
      ${saved.length ? '<details><summary>Закладки</summary>' + saved.map(([c,p]) =>
        link(c,p,chapterTitle(c) + ' · § ' + p)).join('') + '</details>' : ''}
      <h2>Содержание</h2>
      <input type="search" aria-label="Поиск по книге" placeholder="Имя, предмет, место или фраза" maxlength="160" value="${esc(query)}">
      ${S.safe ? '<p class="muted">Поиск только по отмеченным главам. Нажмите кружок рядом с номером, чтобы отметить главу.</p>' : ''}
      <div class="bk-results">${catalog(list)}</div>`;
  }

  function detail(c, p, list) {
    const at = list.indexOf(c);
    const title = '<small>' + authors[c.book] + ' · Глава ' + (at + 1) + '</small>';
    const controls = '<div class="chips">' + readButton(c) +
      button('Прочитано до этой главы', 'until:' + c.id, 'chip') + '</div>';
    if (!visible(c)) return title + '<h1>Глава скрыта</h1><p>Включена защита от спойлеров. Отметьте прочитанную главу, чтобы увидеть подробности.</p>' + controls;
    const rows = local[c.book]?.[c.id];
    const word = norm(query.trim());
    let passage = '';
    if (p && rows?.[p - 1]) {
      const atRow = i => `<p class="${i === p ? 'bk-focus' : ''}">${highlight(rows[i-1], word)}</p>`;
      passage = `<section class="panel bk-passage"><div class="row">
        ${p > 1 ? link(c, p - 1, '← Предыдущий абзац', 'chip') : ''}
        ${bookmark(c, p)}
        ${p < rows.length ? link(c, p + 1, 'Следующий абзац →', 'chip') : ''}</div>
        ${[p - 1, p, p + 1].filter(i => rows[i - 1]).map(atRow).join('')}</section>`;
    } else if (p && !rows) {
      passage = `<section class="panel">${bookmark(c,p)}
        <p>Для чтения отрывка подключите исходный EPUB этого издания. Текст останется в браузере.</p>
        ${upload()}<div role="status" class="bk-notice"></div></section>`;
    } else if (p) passage = '<p role="alert">Такого абзаца нет. Проверьте номер в подробностях.</p>';
    const people = entities().map(e => [e, visibleRefs(e).find(r => r.id === c.id)])
      .filter(pair => pair[1]).sort((a,b) => a[1].p - b[1].p);
    const stories = chapterEvent(c);
    const pictures = !p && window.visuals ? scenesForChapter(c).map(scene =>
      `<a href="#events/${scene.id}" class="scene" data-image="${scene.image}"
        aria-label="К истории · ${esc(scene.title)}">${visuals.painting(scene)}</a>`).join('') : '';
    const adjacent = (item, arrow) => item && visible(item) ? link(item, 0, arrow + chapterTitle(item)) : '<span></span>';
    return `${title}<h1>${chapterTitle(c)}</h1>${passage}
      ${controls}${pictures ? '<div class="bk-scenes">' + pictures + '</div>' : ''}<p class="bk-summary">${esc(c.summary)}</p>
      ${stories ? '<h2>События главы</h2>' + stories : ''}
      ${people.length ? '<h2>В этой главе</h2><div class="chips">' +
        people.map(([e]) => button(esc(nameOf(e)), 'person:' + e.id, 'chip')).join('') + '</div>' : ''}
      ${c.facts.length ? '<h2>Факты</h2>' + c.facts.map(f => link(c, f.p, esc(f.text) +
         '<small>Перейти к отрывку</small>')).join('') : ''}
      <details><summary>Подробности</summary>
        ${p ? '<p>Абзац ' + p + '</p>' : ''}
        ${rows ? `<form class="row bk-jump"><label>Абзац <input type="number" min="1" max="${rows.length}" required value="${p || 1}"> из ${rows.length}</label>
        <button class="btn">Перейти к отрывку</button></form>` : ''}
        <a href="#books/${c.book}">Содержание книги</a>
      </details>
      <div class="bk-next">${adjacent(list[at - 1], '← ')}${adjacent(list[at + 1], '→ ')}</div>`;
  }

  window.openPassage = (id, p) => go('books', id, p);
  window.renderBooks = async (root, id, p) => {
    const panel = document.createElement('div');
    panel.className = 'bk';
    root.replaceChildren(panel);
    if (!ready) await restored;
    if (!root.contains(panel)) return;
    const c = chapters.get(id);
    const book = c?.book || id;
    const list = CHAPTERS.filter(t => t.book === book);
    if (id && (!editions.includes(book) || !inScope(list[0]))) {
      panel.innerHTML = '<h1>Книга недоступна</h1>' +
        (list.length ? '<p>Выбран другой источник.</p>' + button('Показать обе книги', 'reset') : '<p>Проверьте ссылку.</p>') +
        '<p><a href="#books">Мои книги</a></p>';
      const reset = panel.querySelector('button');
      if (reset) reset.onclick = () => { setScope('all'); render(); };
      return;
    }
    query = history.state?.bookQuery || '';
    limit = history.state?.bookLimit || 24;
    p = Number.isSafeInteger(+p) && +p > 0 && +p <= 10000 ? +p : 0;
    function track() {
      if (!c || !visible(c)) return;
      if (p && local[book]?.[id]?.[p - 1]) {
        (S.positions ||= {})[book] = [id, p];
        save();
      }
      recordVisit('books/' + id + (p && (!local[book] || local[book][id]?.[p - 1]) ? '/' + p : ''));
    }
    function draw(focusAction) {
      const expanded = [...panel.querySelectorAll('details')].map(el => el.open);
      panel.innerHTML = c ? detail(c, p, list) : book ? volume(book, list) : bookShelf();
      panel.querySelectorAll('details').forEach((el, i) => { el.open = !!expanded[i]; });
      if (!c) bindProtection(panel, draw);
      const search = panel.querySelector('[type=search]');
      if (search) search.oninput = () => {
        query = search.value;
        limit = 24;
        atlasNav.patch({bookQuery:query, bookLimit:limit});
        panel.querySelector('.bk-results').innerHTML = catalog(list);
      };
      const form = panel.querySelector('form');
      if (form) form.onsubmit = e => {
        e.preventDefault();
        openPassage(id, +form.querySelector('input').value);
      };
      const uploadInput = panel.querySelector('[type=file]');
      if (uploadInput) uploadInput.onchange = async () => {
        const file = uploadInput.files[0];
        if (!file) return;
        uploadInput.disabled = true;
        const notice = panel.querySelector('.bk-notice');
        notice.textContent = 'Проверяем издание…';
        try {
          const data = await unpack(file);
          if (data.book !== book) throw Error('Это другая книга. Выберите издание автора «' + authors[book] + '».');
          local[book] = data.result;
          let message = 'Книга подключена.';
          try {
            await cache(book, data.result);
          } catch {
            message = 'Текст доступен до закрытия страницы. Проверьте свободное место в браузере.';
          }
          if (!root.contains(panel)) return;
          track();
          draw('remove:' + book);
          const status = panel.querySelector('.bk-notice') || document.createElement('p');
          if (!status.isConnected) { status.setAttribute('role','status'); panel.prepend(status); }
          status.textContent = message;
        } catch (error) {
          notice.textContent = error.message;
          uploadInput.value = '';
          uploadInput.disabled = false;
        }
      };
      if (focusAction) panel.querySelector('[data-book-action="' + focusAction + '"]')?.focus({preventScroll:true});
    }
    panel.onclick = async event => {
      const target = event.target.closest('[data-book-action]');
      if (!target) return;
      const [action, key, num] = target.dataset.bookAction.split(':');
      if (action === 'person') return preview(key, source(c), target);
      if (action === 'more') {
        limit += 24;
        atlasNav.patch({bookLimit:limit});
        panel.querySelector('.bk-results').innerHTML = catalog(list);
        return;
      }
      if (action === 'remove') {
        if (!confirm('Удалить текст из этого браузера? Отметки и закладки сохранятся.')) return;
        try {
          await cache(book, null);
        } catch {
          panel.querySelector('.bk-notice').textContent = 'Не удалось очистить хранилище браузера. Повторите попытку.';
          return;
        }
        delete local[book];
      } else if (action === 'mark') {
        toggle(S.bookmarks, key + ':' + num);
      } else {
        const ids = list.map(t => t.id);
        if (action === 'none') {
          if (!confirm('Снять отметки о прочтении этой книги?')) return;
          S.read = S.read.filter(i => !ids.includes(i));
        } else if (action === 'read') {
          S.read = S.read.includes(key) ? S.read.filter(i => i !== key) : S.read.concat(key);
        } else if (action === 'all' || action === 'until') {
          const subset = action === 'all' ? ids : ids.slice(0, ids.indexOf(key) + 1);
          S.read = [...new Set([...S.read, ...subset])];
        } else return;
        save();
        track();
      }
      draw(target.dataset.bookAction);
    };
    track();
    draw();
  };
})();
