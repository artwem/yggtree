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
  const visible = (c) => !S.safe || read(c);
  const inScope = (c) => S.scope === 'all' || S.scope === c.book;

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
  const link = (c, p, label) => button(label, 'open:' + c.id + ':' + p, 'bk-link');
  const markKey = (c, p) => c.id + ':' + p;
  const bookmark = (c, p) =>
    button(
      S.bookmarks.includes(markKey(c, p)) ? '★ Убрать закладку' : '☆ В закладки',
      'mark:' + markKey(c, p),
      'chip',
    );
  const upload = () =>
    '<label class="btn bk-import">Добавить EPUB<input type="file" accept=".epub,application/epub+zip" multiple></label>';
  const chapterTitle = (c) => esc(c.title);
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
      add(c.title, 0);
      if (visible(c)) {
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
    return matches(CHAPTERS.filter(inScope), word).map(([c, p, text, type]) => ({
      type, exact: norm(text) === word,
      render: () => `<a class="bk-link" href="#books/${c.id}${p ? '/' + p : ''}"><small>${source(c)}${p ? ' · § ' + p : ''}</small>${highlight(text, word, true)}</a>`,
    }));
  };
  function catalog(list) {
    const word = norm(query.trim());
    if (word) {
      const hits = matches(list, word);
      return (
        `<p class="muted" role="status">${hits.length ? 'Найдено фрагментов · ' + hits.length : 'Совпадений нет. Попробуйте часть слова или другое написание.'}</p>` +
        hits
          .slice(0, limit)
          .map(([c, p, text]) =>
            link(c, p, `<small>${source(c)} ${p ? '· § ' + p : ''}</small>${highlight(text, word, true)}`),
          )
          .join('') +
        (hits.length > limit ? button('Показать ещё', 'more') : '')
      );
    }
    const saved = S.bookmarks
      .map((key) => key.split(':'))
      .map(([id, p]) => [chapters.get(id), Number(p)])
      .filter(([c, p]) => c && list.includes(c) && visible(c) && p > 0);
    return (
      (saved.length
        ? '<h2>Закладки</h2>' + saved.map(([c, p]) => link(c, p, source(c) + ' · § ' + p)).join('')
        : '') +
      editions
        .map((book) => {
          const items = list.filter((c) => c.book === book);
          const pos = S.positions?.[book];
          const last =
            Array.isArray(pos) &&
            items.find((t) => t.id === pos[0] && visible(t) && Number.isInteger(pos[1]));
          if (!items.length) return '';
          return `<section class="panel bk-volume"><small>${authors[book]}</small>
          <h2>${titles[book]}</h2><div class="row"><span class="muted">Прочитано ${items.filter(read).length} из ${items.length}</span>
          ${downloaded(book) ? button('Отключить EPUB', 'remove:' + book, 'chip') : '<span class="muted">Без EPUB</span>'}</div>
          ${last && downloaded(book) ? link(last, pos[1], 'Последний фрагмент · ' + chapterTitle(last) + ' · § ' + pos[1]) : ''}
          <progress value="${items.filter(read).length}" max="${items.length}"></progress>
          <div class="chips">${button('Отметить все', 'all:' + book, 'chip')}${button('Снять отметки', 'none:' + book, 'chip')}</div>
          ${items
            .map(
              (c, i) =>
                (groups[c.id] ? '<h3>' + groups[c.id] + '</h3>' : '') +
                `
            <div class="bk-entry"><button class="bk-link" data-book-action="open:${c.id}"><span>${String(i + 1).padStart(2, '0')}</span>${chapterTitle(c)}</button>
            <button type="button" class="bk-tick" aria-pressed="${read(c)}" aria-label="Прочитано · ${chapterTitle(c)}" data-book-action="read:${c.id}">${read(c) ? '✓' : '○'}</button></div>`,
            )
            .join('')}
          </section>`;
        })
        .join('')
    );
  }

  function detail(c, p) {
    const index = CHAPTERS.filter((t) => t.book === c.book);
    const at = index.indexOf(c);
    const rows = local[c.book]?.[c.id];
    const allowed = visible(c);
    const word = norm(query.trim());
    let passage = '';
    if (allowed && p) {
      if (rows?.[p - 1]) {
        const atRow = (i) =>
          `<p class="${i === p ? 'bk-focus' : ''}"><small>§ ${i}</small> ${highlight(rows[i - 1], word)}</p>`;
        passage = `<section class="panel bk-passage"><div class="row">${button('← Назад', 'prev:' + Math.max(1, p - 1), 'chip')}${bookmark(c, p)}
          ${button('Далее →', 'prev:' + Math.min(rows.length, p + 1), 'chip')}</div>
          ${[p - 1, p, p + 1]
            .filter((i) => rows[i - 1])
            .map(atRow)
            .join('')}</section>`;
      } else if (!rows) {
        const fact = c.facts.find((f) => f.p === p);
        passage = `<section class="panel"><div class="row"><b>Абзац ${p}</b>${bookmark(c, p)}</div>
          ${fact ? '<p>' + esc(fact.text) + '</p>' : ''}<p>Для просмотра фрагмента добавьте EPUB. Текст останется в этом браузере.</p>${upload()}</section>`;
      }
    }
    const people = allowed
      ? entities()
          .map((e) => [e, refs(e).find((r) => r.id === c.id)])
          .filter((pair) => pair[1])
          .sort((a, b) => a[1].p - b[1].p)
      : [];
    return `<div class="row">${button(query ? '← К результатам' : '← Книги', 'back', 'chip')}<small>${authors[c.book]} · ${at + 1} / ${index.length}</small></div>
      <h1>${chapterTitle(c)}</h1>${!p && window.visuals ? visuals.scene(c) + chapterEvent(c) : ''}${passage}
      <div class="row">${readButton(c)}${button('Прочитано до этой главы', 'until:' + c.id, 'chip')}${allowed ? button('Тренировка', 'study:' + c.id, 'btn primary') : ''}</div>
      ${
        allowed
          ? `<p class="bk-summary">${esc(c.summary)}</p>
      ${people.length ? '<h2>В этой главе</h2><div class="chips">' + people.map(([e]) => button(esc(nameOf(e)), 'person:' + e.id, 'chip')).join('') + '</div>' : ''}
      <h2>Факты</h2>${c.facts.map((f) => link(c, f.p, '<small>§ ' + f.p + '</small>' + esc(f.text))).join('')}
      ${rows ? `<form class="row bk-jump"><label>Абзац <input type="number" min="1" max="${rows.length}" required value="${p || 1}"> из ${rows.length}</label><button class="btn">Открыть</button></form>` : ''}`
          : '<p class="muted">Отметьте главу прочитанной, чтобы открыть подробности и тренировку.</p>'
      }
      <div class="bk-next">${at > 0 ? link(index[at - 1], 0, '← ' + chapterTitle(index[at - 1])) : '<span></span>'}
      ${at + 1 < index.length ? link(index[at + 1], 0, chapterTitle(index[at + 1]) + ' →') : ''}</div>`;
  }

  window.openPassage = (id, p) => go('books', id, p);
  window.renderBooks = async (root, id, p) => {
    if (!Array.isArray(S.bookmarks)) S.bookmarks = [];
    S.bookmarks = S.bookmarks.filter((key) => typeof key === 'string' && /^[gs]\d+:\d+$/.test(key));
    const panel = document.createElement('div');
    panel.className = 'bk';
    root.replaceChildren(panel);
    if (!ready) await restored;
    if (!root.contains(panel)) return;
    const list = CHAPTERS.filter(inScope),
      c = list.find((t) => t.id === id);
    S.positions ||= {};
    if (c && visible(c) && p && local[c.book]?.[c.id]?.[p - 1]) {
      S.positions[c.book] = [c.id, p];
      save();
    }
    p = Number.isSafeInteger(+p) && +p > 0 && +p <= 10000 ? +p : 0;
    if (p && c && visible(c) && (!local[c.book] || local[c.book][id]?.[p - 1]))
      window.recordVisit?.('books/' + id + '/' + p);
    function draw(message = '') {
      const active = editions.filter((k) => list.some((t) => t.book === k) && downloaded(k));
      panel.innerHTML =
        `<div role="status">${esc(message)}</div>` +
        (c
          ? detail(c, p)
          : `
        <div class="row"><h1>Книги</h1>${upload()}</div>
        <input type="search" aria-label="Поиск по книгам" placeholder="Имя, предмет, место или фраза" maxlength="160" value="${esc(query)}">
        <p class="muted">Поиск по главам и фактам${active.length ? ' и по тексту EPUB (' + active.map((k) => authors[k]).join(', ') + ').' : '. Добавьте EPUB, чтобы искать по тексту.'}
        ${S.safe ? 'Для непрочитанных глав доступны только названия.' : ''} Файлы остаются в вашем браузере.</p>
        <div class="bk-results">${catalog(list)}</div>`);
      const search = panel.querySelector('[type=search]');
      if (search)
        search.oninput = () => {
          limit = 24;
          query = search.value;
          panel.querySelector('.bk-results').innerHTML = catalog(list);
        };
      const form = panel.querySelector('form');
      if (form)
        form.onsubmit = (e) => {
          e.preventDefault();
          openPassage(c.id, +form.querySelector('input').value);
        };
      const uploadInput = panel.querySelector('[type=file]');
      if (uploadInput)
        uploadInput.onchange = async () => {
          const notes = [];
          uploadInput.disabled = true;
          for (const file of Array.from(uploadInput.files)) {
            try {
              const { book, result } = await unpack(file);
              local[book] = result;
              try {
                await cache(book, result);
                notes.push(authors[book] + ' · EPUB подключён.');
              } catch {
                notes.push(authors[book] + ' · Текст доступен до закрытия страницы.');
              }
            } catch (e) {
              notes.push(e.message);
            }
          }
          draw(notes.join(' '));
        };
    }
    panel.onclick = async (event) => {
      const target = event.target.closest('[data-book-action]');
      if (!target) return;
      const [action, key, num] = target.dataset.bookAction.split(':');
      if (action === 'all' || action === 'none') {
        const ids = list.filter((t) => t.book === key).map((t) => t.id);
        if (action === 'none' && !confirm('Снять отметки о прочтении этой книги?')) return;
        S.read = S.read.filter((i) => !ids.includes(i));
        if (action === 'all') S.read.push(...ids);
        save();
        draw();
        return;
      }
      if (action === 'until') {
        const ids = list.filter((t) => t.book === c.book).map((t) => t.id);
        S.read = Array.from(new Set(S.read.concat(ids.slice(0, ids.indexOf(key) + 1))));
        save();
        draw();
        return;
      }
      if (action === 'open') return openPassage(key, +num || undefined);
      if (action === 'prev') return openPassage(c.id, +key);
      if (action === 'person') return preview(key, source(c), target);
      if (action === 'study') return go(action, key);
      if (action === 'back') return go('books');
      if (action === 'more') {
        limit += 24;
        panel.querySelector('.bk-results').innerHTML = catalog(list);
        return;
      }
      if (action === 'remove') {
        try {
          await cache(key, null);
        } catch {
          return draw('Не удалось очистить хранилище браузера.');
        }
        delete local[key];
      }
      if (action === 'read' || action === 'mark') {
        const a = action === 'read' ? S.read : S.bookmarks;
        const value = action === 'read' ? key : key + ':' + num;
        if (a.includes(value)) a.splice(a.indexOf(value), 1);
        else a.push(value);
        save();
        if (action === 'read' && !c && !(S.safe && S.bookmarks.some((x) => x.startsWith(key + ':')))) {
          target.textContent = a.includes(value) ? '✓' : '○';
          target.setAttribute('aria-pressed', String(a.includes(value)));
          const volume = target.closest('.bk-volume');
          const progress = volume.querySelector('progress');
          progress.value = volume.querySelectorAll('[aria-pressed=true]').length;
          volume.querySelector('.row .muted').textContent =
            'Прочитано ' + progress.value + ' из ' + progress.max;
          return;
        }
      }
      draw();
    };
    draw();
  };
})();
