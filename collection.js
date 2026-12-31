'use strict';

// The controlling worker owns both cache names and the inventory for this installation.
window.showCollection = (() => {
  const size = bytes => (bytes / 1000000).toLocaleString('ru', { maximumFractionDigits: 2 }) + ' МБ';
  const total = entries => entries.reduce((sum, [, info]) => sum + info.bytes, 0);

  function inventory(worker) {
    return new Promise((resolve, reject) => {
      const { port1, port2 } = new MessageChannel();
      const timer = setTimeout(() => { port1.close(); reject(); }, 5000);
      port1.onmessage = event => {
        clearTimeout(timer);
        port1.close();
        resolve(event.data);
      };
      worker.postMessage('inventory', [port2]);
    });
  }

  async function valid(response, info) {
    if (response?.status !== 200) return false;
    const data = await response.arrayBuffer();
    if (data.byteLength !== info.bytes) return false;
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('') === info.sha256;
  }

  async function missing(cache, entries) {
    const absent = [];
    for (const entry of entries) {
      if (!await valid(await cache.match(entry[0]), entry[1])) absent.push(entry);
    }
    return absent;
  }

  async function download(cache, pending, count, status, progress) {
    let saved = count - pending.length;
    for (const [file, info] of pending) {
      status.textContent = 'Загружаем оригиналы · ' + (saved + 1) + ' из ' + count;
      try {
        const response = await fetch(file, {
          cache: 'no-store', headers: { 'X-Yggtree-Download': '1' }, signal: AbortSignal.timeout?.(30000),
        });
        if (!await valid(response.clone(), info)) throw Error();
        await cache.put(file, response);
        saved++;
        progress(saved, info.bytes);
      } catch (error) {
        return error.name === 'QuotaExceededError'
          ? 'Не хватает места. Освободите место и повторите загрузку.'
          : 'Загрузка прервана. Проверьте подключение и повторите попытку.';
      }
    }
    return '';
  }

  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    const box = document.getElementById('offline');
    if (box) showCollection(box);
  });

  return function show(box) {
    box.innerHTML = '<h2>Базовый набор</h2><p role="status"></p><p class="portraits-ready"></p>' +
      '<p>Базовый набор включает тексты атласа, карты, портреты и миниатюры. Для увеличения иллюстраций в полном качестве без сети скачайте оригиналы.</p>' +
      '<h2>Оригиналы иллюстраций</h2><p class="volume"></p><p role="status"></p>' +
      '<button class="btn primary" disabled>Скачать всю коллекцию</button>' +
      '<button class="btn" disabled>Удалить загруженные оригиналы</button><p><small></small></p>';
    const [base, status] = box.querySelectorAll('[role=status]');
    const [save, remove] = box.querySelectorAll('button');
    const volume = box.querySelector('.volume');
    const sw = navigator.serviceWorker;

    async function manage(action) {
      save.disabled = remove.disabled = true;
      base.textContent = 'Проверяем доступность офлайн…';
      status.textContent = '';
      volume.textContent = '';
      const portraits = box.querySelector('.portraits-ready');
      portraits.textContent = '';
      try {
        if (!sw || !window.caches) throw Error();
        if (!sw.controller) {
          base.textContent = 'Ожидаем загрузку атласа. Если она не начинается, проверьте подключение и перезагрузите страницу.';
          return;
        }
        const { shell, files, collection, originals } = await inventory(sw.controller);
        const required = await caches.open(shell);
        const ready = await Promise.all(files.map(async file => (await required.match(file))?.status === 200));
        base.textContent = ready.every(Boolean) ? 'Атлас готов к работе офлайн'
          : 'Базовая версия загружена не полностью. Проверьте подключение.';
        const faces = files.filter(file => /\/faces\d*\.webp$/.test(file));
        portraits.textContent = faces.length && faces.every(file => ready[files.indexOf(file)])
          ? 'Портреты доступны без сети.' : 'Часть портретов может быть недоступна без сети.';
        const entries = Object.entries(originals);
        const bytes = total(entries);
        const report = (count, remaining) => {
          volume.textContent = 'Сохранено ' + count + ' из ' + entries.length + ' · ' +
            size(bytes - remaining) + '. Осталось скачать ' + size(remaining) + '.';
        };
        const update = async () => {
          let result = '';
          if (action === 'remove') {
            await caches.delete(collection);
            result = 'Загруженные оригиналы удалены.';
          }
          const exists = action === 'save' || await caches.has(collection);
          const cache = exists ? await caches.open(collection) : null;
          let pending = cache ? await missing(cache, entries) : entries;
          if (action === 'save') {
            let remaining = total(pending);
            report(entries.length - pending.length, remaining);
            result = await download(cache, pending, entries.length, status, (saved, added) => {
              remaining -= added;
              report(saved, remaining);
            });
            status.textContent = 'Проверяем сохранённые оригиналы…';
            pending = await missing(cache, entries);
          }
          const count = entries.length - pending.length;
          report(count, total(pending));
          status.textContent = result || (!pending.length ? 'Все оригиналы доступны офлайн.'
            : count ? 'Коллекция загружена частично.' : '');
          save.textContent = count && pending.length ? 'Продолжить загрузку' : 'Скачать всю коллекцию';
          save.disabled = !pending.length;
          remove.disabled = !cache || !(await cache.keys()).length;
        };
        if (navigator.locks) await navigator.locks.request(collection, update);
        else await update();
        const storage = await navigator.storage?.estimate?.().catch(() => null);
        if (storage) box.querySelector('small').textContent = 'Данные сайта в браузере · ' + size(storage.usage);
      } catch {
        base.textContent = 'Не удалось проверить офлайн-режим. Проверьте разрешение на хранение данных и перезагрузите страницу.';
        status.textContent = '';
      }
    }
    save.onclick = () => manage('save');
    remove.onclick = () => {
      if (confirm('Удалить оригиналы иллюстраций с устройства? Миниатюры и избранное сохранятся.')) manage('remove');
    };
    manage();
  };
})();
